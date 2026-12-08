/**
 * Vercel Serverless Function: POST /api/evaluate
 * Evaluates a campus marketplace product using Google Gemini API on the server side.
 * Never exposes GEMINI_API_KEY to the browser bundle.
 *
 * When GEMINI_API_KEY is absent or the upstream Gemini API is unavailable,
 * returns a clearly labeled rule-based demonstration mode (isAiGenerated: false).
 */

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

function formatINR(amount) {
  const num = Number(amount);
  if (Number.isNaN(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

function detectMissingInformation({ category, askingPrice, budget, specs, condition }) {
  const missing = [];
  const specsTrimmed = (specs || '').trim();
  const specsLower = specsTrimmed.toLowerCase();

  if (!specsTrimmed || specsTrimmed.length < 12) {
    missing.push(
      'Detailed hardware/product specifications were not provided — compatibility and feature value cannot be fully verified.'
    );
  }
  if (!askingPrice || Number(askingPrice) <= 0) {
    missing.push('Asking price was omitted or ₹0 — price-to-feature ratio cannot be calculated accurately.');
  }
  if (!budget || Number(budget) <= 0) {
    missing.push('Maximum student budget was not specified — affordability headroom is unknown.');
  }
  if (condition !== 'New') {
    missing.push(
      'Age of the item, usage history, and remaining warranty or original purchase receipt were not specified.'
    );
  }

  if (category === 'Laptops') {
    if (!specsLower.includes('ram') && !specsLower.includes('gb') && !specsLower.includes('memory')) {
      missing.push('RAM capacity and upgradability were not explicitly stated.');
    }
    if (!specsLower.includes('battery') && !specsLower.includes('cycle')) {
      missing.push('Battery health percentage / charge cycle count was not provided.');
    }
    if (!specsLower.includes('ssd') && !specsLower.includes('storage') && !specsLower.includes('tb')) {
      missing.push('Storage capacity and drive type (NVMe/SATA) were not provided.');
    }
  } else if (category === 'Engineering Kits') {
    if (!specsLower.includes('tested') && !specsLower.includes('working')) {
      missing.push('Confirmation of whether all sensors, pins, and multimeter probes are tested working.');
    }
  } else if (category === 'Books & Notes') {
    if (!specsLower.includes('edition') && !specsLower.includes('isbn')) {
      missing.push('Edition number / ISBN matching your current course syllabus was not provided.');
    }
  } else if (category === 'Electronics') {
    if (!specsLower.includes('battery') && !specsLower.includes('cable') && !specsLower.includes('box')) {
      missing.push('Included original accessories (charger, cables, carrying case) and battery wear were not stated.');
    }
  }

  return missing;
}

function buildRuleBasedDemo({
  productName,
  category,
  condition,
  askingPrice,
  budget,
  intendedUsage,
  specs,
  catalogMatches = [],
  sourceListingMeta = null,
}) {
  const price = Number(askingPrice) || 0;
  const maxBudget = Number(budget) || 0;
  const specsTrimmed = (specs || '').trim();
  const usageLower = (intendedUsage || '').toLowerCase();
  const specsLower = specsTrimmed.toLowerCase();

  const hasPrice = price > 0;
  const hasBudget = maxBudget > 0;
  const hasSpecs = specsTrimmed.length >= 12;
  const sufficientData = hasPrice && hasSpecs && intendedUsage.trim().length >= 8;

  const missingInformation = detectMissingInformation({
    category,
    askingPrice: price,
    budget: maxBudget,
    specs: specsTrimmed,
    condition,
  });

  // Transparent deterministic scoring based ONLY on user-provided fields
  let score = 68;
  const reasoningSteps = [];

  if (condition === 'New') {
    score += 10;
    reasoningSteps.push(`Condition "${condition}" adds +10 baseline points.`);
  } else if (condition === 'Like New') {
    score += 8;
    reasoningSteps.push(`Condition "${condition}" adds +8 baseline points.`);
  } else if (condition === 'Good') {
    score += 2;
    reasoningSteps.push(`Condition "${condition}" adds +2 baseline points.`);
  } else {
    score -= 8;
    reasoningSteps.push(`Condition "${condition}" subtracts 8 points due to expected wear.`);
  }

  if (hasPrice && hasBudget) {
    const ratio = price / maxBudget;
    if (ratio <= 0.75) {
      score += 12;
      reasoningSteps.push(
        `Asking price (${formatINR(price)}) is ${Math.round((1 - ratio) * 100)}% under your ${formatINR(maxBudget)} budget (+12).`
      );
    } else if (ratio <= 1.0) {
      score += 6;
      reasoningSteps.push(
        `Asking price (${formatINR(price)}) fits within your ${formatINR(maxBudget)} budget (+6).`
      );
    } else if (ratio <= 1.15) {
      score -= 8;
      reasoningSteps.push(
        `Asking price (${formatINR(price)}) exceeds your ${formatINR(maxBudget)} budget by ${formatINR(price - maxBudget)} (-8).`
      );
    } else {
      score -= 18;
      reasoningSteps.push(
        `Asking price (${formatINR(price)}) is significantly above your ${formatINR(maxBudget)} budget (-18).`
      );
    }
  } else {
    score -= 6;
    reasoningSteps.push('Missing price or budget figure reduces confidence (-6).');
  }

  const heavyTasks = ['ml', 'machine learning', 'cad', 'solidworks', 'video', '3d', 'blender', 'gaming', 'docker'];
  const needsHeavySpec = heavyTasks.some((kw) => usageLower.includes(kw));
  const mentionedHighSpec = ['16gb', '32gb', 'rtx', 'm1', 'm2', 'm3', 'ryzen 7', 'i7', 'ssd'].some(
    (kw) => specsLower.includes(kw) || productName.toLowerCase().includes(kw)
  );

  if (!hasSpecs) {
    score -= 8;
    reasoningSteps.push('Minimal or missing specifications reduce assessment confidence (-8).');
  } else if (category === 'Laptops' && needsHeavySpec && !mentionedHighSpec) {
    score -= 10;
    reasoningSteps.push(
      `Stated usage ("${intendedUsage}") includes demanding workloads, but high-RAM/GPU specs were not explicitly listed (-10).`
    );
  } else if (needsHeavySpec && mentionedHighSpec) {
    score += 5;
    reasoningSteps.push('Provided specs include components aligned with heavy coursework (+5).');
  }

  score = Math.max(20, Math.min(95, Math.round(score)));

  let verdict = 'Fair Option — Verify Specs';
  if (!sufficientData) {
    verdict = 'Insufficient Data — Verify Details';
  } else if (hasBudget && price > maxBudget) {
    verdict = 'Over Budget — Negotiate';
  } else if (score >= 82) {
    verdict = 'Strong Budget & Spec Fit';
  } else if (score < 55) {
    verdict = 'Caution Advised';
  }

  const advantages = [];
  if (hasPrice && hasBudget && price <= maxBudget) {
    advantages.push(
      `Stays within your stated ${formatINR(maxBudget)} budget with ${formatINR(maxBudget - price)} remaining.`
    );
  }
  if (hasSpecs) {
    advantages.push(
      `User-provided specs ("${specsTrimmed.slice(0, 100)}${specsTrimmed.length > 100 ? '...' : ''}") offer concrete criteria to verify during meetup.`
    );
  }
  advantages.push(
    `Listed in "${condition}" condition under ${category}, allowing physical inspection on campus before paying.`
  );

  const disadvantages = [
    'Rule-based demonstration analysis: no live Gemini reasoning or external benchmark lookup was performed.',
  ];
  if (hasPrice && hasBudget && price > maxBudget) {
    disadvantages.push(
      `Asking price exceeds your ${formatINR(maxBudget)} target budget by ${formatINR(price - maxBudget)}.`
    );
  }
  if (!hasSpecs) {
    disadvantages.push(
      'Specifications are too sparse to confirm exact hardware capability without contacting the seller.'
    );
  }
  if (condition === 'Good' || condition === 'Fair') {
    disadvantages.push(
      `Stated condition ("${condition}") implies prior use; wear, battery degradation, or missing accessories are possible.`
    );
  }

  const priceToFeatureAssessment = !hasPrice
    ? 'Asking price was not provided, so price-to-feature value in INR cannot be evaluated.'
    : !hasSpecs
    ? `At ${formatINR(price)}, price-to-feature value cannot be judged reliably because detailed specifications were not provided. This price is user-supplied and not externally verified.`
    : hasBudget
    ? `At ${formatINR(price)} against a ${formatINR(maxBudget)} budget for "${condition}" ${category}, the price-to-feature alignment depends strictly on verifying the user-provided specs (${specsTrimmed}) in person. No live Indian retail price lookup was performed, so this price is not externally verified.`
    : `Listed at ${formatINR(price)} in "${condition}" condition (not externally verified against live retail sources). Add your maximum INR budget to evaluate affordability headroom.`;

  const purposeSuitability = !hasSpecs
    ? `Cannot confirm suitability for "${intendedUsage}" because key specifications were not provided. Ask the seller for exact model/spec details first.`
    : category === 'Laptops' && needsHeavySpec && !mentionedHighSpec
    ? `Caution for "${intendedUsage}": demanding engineering/ML/CAD tasks typically benefit from 16GB+ RAM and modern multi-core or GPU hardware, which are not confirmed in the provided specs.`
    : `Based on the stated specs and ${category} category, this item appears structurally aligned with "${intendedUsage}", subject to physical verification.`;

  const assumptions = [
    'All product attributes (price, condition, and specifications) are treated as unverified user-provided statements until inspected in person.',
    'This evaluation does not verify current retail market prices or seller identity beyond what is provided in the form.',
    ...(hasBudget
      ? [`Assumes ${formatINR(maxBudget)} is your total ceiling including any needed accessories or adapters.`]
      : ['Assumes you are open to price negotiation since no budget limit was provided.']),
  ];

  const prePurchaseChecks = [
    'Inspect the item at a well-lit public campus spot (e.g., Library Atrium or Student Union) during daytime.',
    'Verify that every user-listed specification matches the physical hardware/edition on the device or label.',
    condition === 'New'
      ? 'Confirm factory seal or original purchase invoice before payment.'
      : 'Test power-on, ports, display/buttons, and battery/structural condition for at least 5 minutes.',
    'Confirm all essential accessories (charger, cables, sensors, or stylus) are included in the agreed price.',
  ];

  const userProvided = [
    `Product: ${productName}`,
    `Category: ${category}`,
    `Condition: ${condition}`,
    `Asking Price: ${hasPrice ? formatINR(price) : 'Not provided'}`,
    `Student Budget: ${hasBudget ? formatINR(maxBudget) : 'Not provided'}`,
    `Intended Usage: ${intendedUsage}`,
    `Specifications: ${specsTrimmed || 'None provided'}`,
  ];

  const verifiedContext = sourceListingMeta
    ? `Linked to CampusCart listing "${sourceListingMeta.title}" (${sourceListingMeta.isSample ? 'Demo Sample Catalog Entry' : 'User-Submitted Campus Listing'} — specs/condition remain seller-declared).`
    : 'No verified external catalog or manufacturer spec sheet was matched; all inputs are user-provided.';

  const validMatches = Array.isArray(catalogMatches) ? catalogMatches.slice(0, 3) : [];
  const alternativeRecommendations = sufficientData
    ? {
        hasSufficientData: true,
        summary:
          validMatches.length > 0
            ? `Based on your ${formatINR(hasBudget ? maxBudget : price)} target and ${category} category, ${validMatches.length} CampusCart listing(s) fit within range for side-by-side comparison.`
            : 'Sufficient inputs were provided, though no lower-priced listings in the same category currently exist in the local CampusCart catalog.',
        suggestions: validMatches.map((m) => ({
          id: m.id,
          title: m.title,
          price: m.price,
          condition: m.condition,
          isSample: Boolean(m.isSample),
          rationale: `Listed at ${formatINR(m.price)} (${m.condition}) in ${m.category} — compare specifications directly against your "${intendedUsage}" requirement.`,
        })),
      }
    : {
        hasSufficientData: false,
        summary:
          'Insufficient specification or price data was provided to make reliable alternative recommendations. Add concrete specifications and an asking price to unlock tailored alternatives.',
        suggestions: [],
      };

  return {
    overallEvaluation: {
      verdict,
      score,
      summary: `${productName} (${condition}${hasPrice ? `, ${formatINR(price)}` : ''}) received a rule-based score of ${score}/100 for "${intendedUsage}".`,
      reasoning: reasoningSteps.join(' '),
    },
    advantages,
    disadvantages,
    priceToFeatureAssessment,
    purposeSuitability,
    assumptions,
    missingInformation,
    prePurchaseChecks,
    dataProvenance: {
      userProvided,
      verifiedContext,
    },
    alternativeRecommendations,
  };
}

export async function evaluateProductRequest(payload) {
  const {
    productName = '',
    category = 'Electronics',
    condition = 'Good',
    askingPrice = 0,
    budget = 0,
    intendedUsage = '',
    specs = '',
    catalogMatches = [],
    sourceListingMeta = null,
    simulateError = false,
  } = payload || {};

  if (simulateError) {
    return {
      status: 503,
      body: {
        ok: false,
        error: 'Simulated evaluation service error requested for error-state verification.',
      },
    };
  }

  if (!productName.trim() || !intendedUsage.trim()) {
    return {
      status: 400,
      body: {
        ok: false,
        error: 'Please provide both the product name and your intended usage before evaluating.',
      },
    };
  }

  if (Number(askingPrice) < 0 || Number(budget) < 0) {
    return {
      status: 400,
      body: {
        ok: false,
        error: 'Price and budget values cannot be negative.',
      },
    };
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return {
      status: 200,
      body: {
        ok: true,
        isAiGenerated: false,
        mode: 'rule-based-demo',
        model: 'campuscart-rule-engine-v2',
        notice:
          'Rule-Based Demonstration Mode (Not AI-Generated): GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Vercel or .env to enable live Gemini AI evaluation.',
        evaluation: buildRuleBasedDemo({
          productName,
          category,
          condition,
          askingPrice,
          budget,
          intendedUsage,
          specs,
          catalogMatches,
          sourceListingMeta,
        }),
      },
    };
  }

  const trimmedCatalog = (Array.isArray(catalogMatches) ? catalogMatches : [])
    .slice(0, 4)
    .map((m) => ({
      id: m.id,
      title: m.title,
      priceINR: m.price,
      condition: m.condition,
      category: m.category,
      isSample: Boolean(m.isSample),
    }));

  const prompt = `You are CampusCart's strict, honest Product Evaluation Assistant for college students.
CRITICAL INTEGRITY RULES — FOLLOW ALL OF THEM WITHOUT EXCEPTION:
1. NEVER invent specifications that were not explicitly provided by the user. If RAM, storage, battery health, edition, or accessories are missing, list them under "missingInformation".
2. NEVER invent live retail/store prices or unverified claims about build quality or defect rates.
3. Clearly identify every assumption you make under "assumptions".
4. Explain your reasoning transparently under "overallEvaluation.reasoning".
5. Explicitly distinguish user-provided input claims from verified data under "dataProvenance".
6. Only provide "alternativeRecommendations.suggestions" when sufficient specification, price, and usage data exists AND only select alternatives from the provided CampusCart catalog list below (or set hasSufficientData: false if specs or price are missing/sparse).

USER-PROVIDED INPUTS (UNVERIFIED):
- Product Name: ${productName}
- Product Category: ${category}
- Asking Price (INR): ${Number(askingPrice) > 0 ? `₹${askingPrice}` : 'Not provided'}
- Specifications: ${specs?.trim() || 'None provided'}
- Product Condition: ${condition}
- Intended Usage: ${intendedUsage}
- User Budget (INR): ${Number(budget) > 0 ? `₹${budget}` : 'Not provided'}

OPTIONAL CAMPUSCART CATALOG ITEMS IN BUDGET RANGE (user/sample listings, not manufacturer specs):
${trimmedCatalog.length ? JSON.stringify(trimmedCatalog) : 'None provided'}

Return ONLY valid JSON matching this exact schema:
{
  "overallEvaluation": {
    "verdict": "<concise verdict e.g. Strong Budget & Spec Fit | Fair Option — Verify Specs | Over Budget — Negotiate | Insufficient Data>",
    "score": <integer 0 to 100>,
    "summary": "<2-sentence overall evaluation>",
    "reasoning": "<2-3 sentences explaining the exact step-by-step reasoning behind the verdict and score>"
  },
  "advantages": ["<advantage 1>", "<advantage 2>"],
  "disadvantages": ["<disadvantage 1>", "<disadvantage 2>"],
  "priceToFeatureAssessment": "<2 sentences evaluating price vs stated features and budget without inventing external prices>",
  "purposeSuitability": "<2 sentences evaluating suitability for the stated intended usage based strictly on provided specs>",
  "assumptions": ["<explicit assumption 1>", "<explicit assumption 2>"],
  "missingInformation": ["<missing detail 1>", "<missing detail 2>"],
  "prePurchaseChecks": ["<hands-on check 1>", "<hands-on check 2>", "<hands-on check 3>"],
  "dataProvenance": {
    "userProvided": ["<list of key facts supplied by user>"],
    "verifiedContext": "<explicit statement noting what is verified vs unverified user-supplied input>"
  },
  "alternativeRecommendations": {
    "hasSufficientData": <boolean>,
    "summary": "<1-2 sentences explaining whether sufficient data exists to recommend alternatives>",
    "suggestions": [
      {
        "id": "<catalog item id if from catalog list, else empty string>",
        "title": "<item title>",
        "price": <number or null>,
        "condition": "<condition>",
        "rationale": "<1 sentence grounded comparison>"
      }
    ]
  }
}`;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      GEMINI_MODEL
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return {
        status: 200,
        body: {
          ok: true,
          isAiGenerated: false,
          mode: 'rule-based-demo',
          model: 'campuscart-rule-engine-v2',
          notice: `Rule-Based Demonstration Mode (Not AI-Generated): Gemini API returned HTTP ${response.status}. Falling back to transparent rule-based analysis.`,
          upstreamError: errorText.slice(0, 200),
          evaluation: buildRuleBasedDemo({
            productName,
            category,
            condition,
            askingPrice,
            budget,
            intendedUsage,
            specs,
            catalogMatches,
            sourceListingMeta,
          }),
        },
      };
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error('Empty response from Gemini API');
    }

    const parsed = JSON.parse(rawText);
    return {
      status: 200,
      body: {
        ok: true,
        isAiGenerated: true,
        mode: 'gemini-live',
        model: GEMINI_MODEL,
        evaluation: parsed,
      },
    };
  } catch (err) {
    return {
      status: 200,
      body: {
        ok: true,
        isAiGenerated: false,
        mode: 'rule-based-demo',
        model: 'campuscart-rule-engine-v2',
        notice: `Rule-Based Demonstration Mode (Not AI-Generated): Live Gemini API unavailable (${err.message}).`,
        evaluation: buildRuleBasedDemo({
          productName,
          category,
          condition,
          askingPrice,
          budget,
          intendedUsage,
          specs,
          catalogMatches,
          sourceListingMeta,
        }),
      },
    };
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed. Use POST.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON request body.' });
    }
  }

  const result = await evaluateProductRequest(body);
  return res.status(result.status).json(result.body);
}
