import { CATEGORIES } from './categories';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const isMock = !GEMINI_API_KEY || GEMINI_API_KEY.includes('your-');

const SYSTEM_PROMPT = `You are a high-precision data extraction engine for Prolve, an intelligence platform processing women's apparel signals in India.
Your objective is to analyze user-submitted signals (which may be in English, Hindi, Hinglish, or other Indian languages) and classify the apparel defect with high accuracy.

PRODUCT CATEGORIES: Kurtis, Salwar Kameez, Jeans, T-Shirts, Innerwear, Activewear
ISSUE TYPES PER CATEGORY:
- Kurtis: fit, fabric, utility, durability, design, sizing, pricing, comfort
- Salwar Kameez: fit, fabric, stitching, dupatta, design, durability, sizing, pricing
- Jeans: fit, fabric, fading, stretch, pockets, waist, length, pricing
- T-Shirts: fit, fabric, shrinkage, neckline, print, transparency, pricing
- Innerwear: fit, fabric, comfort, elastic, durability, sizing, availability, pricing
- Activewear: fit, fabric, moisture, support, transparency, pockets, durability, pricing

Respond ONLY with a valid JSON object (no markdown, no code fences):
{
  "detectedLanguage": "english|hindi|hinglish|bengali|tamil|telugu|other",
  "translatedText": "Precise English translation of the signal",
  "category": "one of: kurtis, salwar_kameez, jeans, tshirts, innerwear, activewear",
  "issueType": "one of the issue types for the detected category",
  "severity": "high|medium|low",
  "sentiment": "frustrated|angry|disappointed|annoyed|neutral|constructive",
  "confidence": 0.0 to 1.0,
  "suggestedTitle": "A concise, analytical summary of the defect (max 60 chars)"
}

If the text is NOT about women's apparel, respond with: {"error": "not_apparel", "message": "Signal rejected: Content outside operational parameters."}
If the text is abusive or inappropriate, respond with: {"error": "inappropriate", "message": "Signal rejected: Content violates processing guidelines."}`;

// Common Hindi/Hinglish words in Latin script for language detection
const HINGLISH_MARKERS = [
  'mein', 'hai', 'nahi', 'bohot', 'bahut', 'jaldi', 'yaar', 'bhi',
  'kya', 'kaise', 'kitna', 'kitni', 'kahan', 'kab', 'kyun', 'kaisa',
  'achha', 'accha', 'acha', 'theek', 'thik',
  'ho', 'hota', 'hoti', 'hote', 'jaata', 'jaati', 'jaate',
  'karta', 'karti', 'karte', 'milta', 'milti', 'milte',
  'wala', 'wali', 'wale', 'se', 'ka', 'ki', 'ke', 'ko', 'pe', 'par',
  'toh', 'lekin', 'aur', 'ya', 'agar', 'jab', 'tab',
  'ek', 'do', 'teen', 'char', 'paanch',
  'toot', 'tooti', 'kharab', 'ganda', 'gandi', 'pakka', 'pehle', 'baad',
  'kapda', 'kapde', 'pehen', 'pehan', 'dhul', 'dhone', 'wash',
  'mahine', 'din', 'saal', 'baar', 'dafa',
  'rakhein', 'rakho', 'dekho', 'dikhta', 'dikhti',
  'khul', 'khulti', 'khulta', 'phata', 'phati', 'gira',
  'fatt', 'fatti', 'dupatte', 'dupatta', 'chiffon', 'k',
];

function detectLanguage(text) {
  // Check for Devanagari script → Hindi
  if (/[\u0900-\u097F]/.test(text)) return 'hindi';
  // Check for Bengali script
  if (/[\u0980-\u09FF]/.test(text)) return 'bengali';
  // Check for Tamil script
  if (/[\u0B80-\u0BFF]/.test(text)) return 'tamil';
  // Check for Telugu script
  if (/[\u0C00-\u0C7F]/.test(text)) return 'telugu';

  // Check for Hinglish (Hindi words written in Latin script)
  const words = text.toLowerCase().split(/\s+/);
  const hinglishHits = words.filter(w => HINGLISH_MARKERS.includes(w));
  if (hinglishHits.length >= 2 || (hinglishHits.length >= 1 && words.length <= 6)) return 'hinglish';

  return 'english';
}

// Issue keyword groups for smarter mapping
const ISSUE_KEYWORDS = {
  durability: ['toot', 'tooti', 'break', 'broken', 'tear', 'torn', 'kharab', 'phata', 'phati', 'fatt', 'fatti', 'khul', 'khulti', 'khulta', 'damage', 'last', 'month', 'mahine', 'week', 'din', 'quality'],
  elastic: ['elastic', 'loose', 'dhila', 'dhili', 'band', 'strap', 'hook'],
  fit: ['fit', 'fitting', 'tight', 'chhota', 'bada', 'badi', 'size', 'loose fit', 'baggy'],
  fabric: ['fabric', 'kapda', 'material', 'cloth', 'rough', 'scratchy', 'irritation', 'skin', 'chiffon', 'silk', 'cotton', 'polyester', 'georgette', 'crepe'],
  fading: ['fade', 'fading', 'color', 'colour', 'rang', 'dhul', 'wash'],
  shrinkage: ['shrink', 'shrinkage', 'sikud', 'chhota ho', 'small after wash'],
  utility: ['pocket', 'pockets', 'rakhein', 'rakho', 'utility', 'functional'],
  stitching: ['stitch', 'stitching', 'silai', 'seam', 'sewing', 'khul'],
  support: ['support', 'sahara', 'hold', 'bounce', 'uncomfortable'],
  comfort: ['comfort', 'aaram', 'uncomfortable', 'irritation', 'chubh', 'khujli'],
  sizing: ['sizing', 'size chart', 'inconsistent', 'alag alag', 'different'],
  transparency: ['transparent', 'see through', 'dikhta', 'dikhti', 'thin'],
  pricing: ['price', 'expensive', 'mehenga', 'mehengi', 'cost', 'paisa', 'value'],
  pockets: ['pocket', 'pockets', 'rakhein', 'rakho'],
  moisture: ['sweat', 'paseena', 'moisture', 'wet', 'geela'],
  neckline: ['neck', 'neckline', 'collar', 'gala'],
  print: ['print', 'design', 'pattern', 'dhul', 'uttar'],
  waist: ['waist', 'kamar', 'belt', 'button'],
  length: ['length', 'lambi', 'chhoti', 'short', 'long', 'lambai'],
  stretch: ['stretch', 'shape', 'baggy', 'knee'],
  dupatta: ['dupatta', 'dupatte', 'chunni', 'odhni'],
  availability: ['available', 'milta', 'milti', 'stock', 'out of stock'],
};

// Mock translation map for common Hinglish phrases
const TRANSLATION_HINTS = {
  'toot': 'breaks', 'tooti': 'breaks', 'fatt': 'tears', 'fatti': 'tears',
  'jaldi': 'quickly', 'bohot': 'very', 'bahut': 'very',
  'nahi': 'not', 'hai': 'is/are', 'kharab': 'bad/damaged', 'phata': 'torn',
  'khul': 'opens/comes apart', 'loose': 'loose', 'dhila': 'loose',
  'mahine': 'months', 'din': 'days', 'baar': 'times', 'wash': 'wash',
  'pehen': 'wear', 'kapda': 'cloth', 'mein': 'in', 'ka': 'of', 'ki': 'of', 'k': 'of',
  'dupatte': 'dupattas', 'dupatta': 'dupatta', 'jaate': 'go/happen', 'jaata': 'goes/happens',
};

function mockClassify(text) {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/);
  let category = 'kurtis', issueType = 'other', severity = 'medium';

  // --- Category detection ---
  if (lower.includes('jean')) { category = 'jeans'; issueType = 'fit'; }
  else if (lower.includes('kurti') || lower.includes('kurta')) { category = 'kurtis'; issueType = 'utility'; }
  else if (lower.includes('salwar') || lower.includes('kameez') || lower.includes('suit') || lower.includes('dupatta') || lower.includes('dupatte') || lower.includes('chunni')) { category = 'salwar_kameez'; issueType = 'stitching'; }
  else if (lower.includes('t-shirt') || lower.includes('tshirt') || lower.includes('tee ')) { category = 'tshirts'; issueType = 'shrinkage'; }
  else if (lower.includes('inner') || lower.includes('bra') || lower.includes('underwear') || lower.includes('panty') || lower.includes('panties') || lower.includes('wiring')) { category = 'innerwear'; issueType = 'durability'; }
  else if (lower.includes('active') || lower.includes('gym') || lower.includes('sport') || lower.includes('yoga') || lower.includes('legging')) { category = 'activewear'; issueType = 'support'; }

  // --- Issue type detection (overrides default) ---
  // Check each keyword group and pick the best match
  let bestMatch = null;
  let bestScore = 0;
  for (const [issue, keywords] of Object.entries(ISSUE_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (lower.includes(kw)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = issue;
    }
  }
  if (bestMatch && bestScore > 0) issueType = bestMatch;

  // --- Make sure issueType exists in the category ---
  const categoryData = CATEGORIES[category];
  if (categoryData && !categoryData.issues[issueType]) {
    // Fall back to closest valid issue or 'other'
    const validIssues = Object.keys(categoryData.issues);
    issueType = validIssues.includes('durability') ? 'durability' : validIssues[0] || 'other';
  }

  // --- Severity detection ---
  if (lower.includes('bohot') || lower.includes('bahut') || lower.includes('very') || lower.includes('extremely') || lower.includes('worst')) severity = 'high';
  if (lower.includes('thoda') || lower.includes('slightly') || lower.includes('minor') || lower.includes('sometimes')) severity = 'low';

  // --- Language detection ---
  const detectedLanguage = detectLanguage(text);

  // --- Generate contextual summary ---
  const issueLabel = categoryData?.issues[issueType] || 'Quality anomalies';
  const catLabel = categoryData?.label || category;
  let suggestedTitle = `Signal: ${issueLabel} in ${catLabel}`;

  // Try to make summary more specific based on keywords
  if (lower.includes('toot') || lower.includes('break') || lower.includes('broken') || lower.includes('fatt') || lower.includes('fatti')) suggestedTitle = `Structural Failure: Damage in ${catLabel}`;
  if (lower.includes('fade') || lower.includes('rang')) suggestedTitle = `Material Degradation: Color fading in ${catLabel}`;
  if (lower.includes('shrink') || lower.includes('sikud')) suggestedTitle = `Dimensional Instability: Shrinkage in ${catLabel}`;
  if (lower.includes('pocket') || lower.includes('rakhein')) suggestedTitle = `Utility Deficit: Missing functional pockets in ${catLabel}`;
  if (lower.includes('elastic') || lower.includes('dhila')) suggestedTitle = `Material Failure: Elastic deterioration in ${catLabel}`;
  if (lower.includes('stitch') || lower.includes('silai') || lower.includes('khul')) suggestedTitle = `Construction Defect: Poor stitching in ${catLabel}`;
  if (lower.includes('support')) suggestedTitle = `Ergonomic Defect: Inadequate support in ${catLabel}`;
  if (lower.includes('transparent') || lower.includes('dikhta')) suggestedTitle = `Material Defect: High transparency in ${catLabel}`;
  if (lower.includes('wiring')) suggestedTitle = `Structural Defect: Underwire failure in ${catLabel}`;

  // --- Generate mock translation for Hinglish ---
  let translatedText = text;
  if (detectedLanguage === 'hinglish') {
    // Simple word-by-word hint (real Gemini would do this properly)
    translatedText = words.map(w => TRANSLATION_HINTS[w] || w).join(' ');
    // Capitalize first letter
    translatedText = translatedText.charAt(0).toUpperCase() + translatedText.slice(1);
  }

  return {
    detectedLanguage,
    translatedText,
    category,
    issueType,
    severity,
    sentiment: 'frustrated',
    confidence: 0.85,
    suggestedTitle
  };
}

export async function classifyProblem(rawText) {
  if (isMock) {
    // Simulate network delay
    await new Promise(r => setTimeout(r, 800));
    return mockClassify(rawText);
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ parts: [{ text: rawText }] }],
          generationConfig: {
            temperature: 0.2,
            topP: 0.8,
            maxOutputTokens: 500,
            responseMimeType: 'application/json'
          }
        })
      }
    );

    const data = await response.json();
    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!resultText) throw new Error('Empty response from Gemini');

    const result = JSON.parse(resultText);
    if (result.error) return { error: result.error, message: result.message };
    return result;
  } catch (err) {
    console.error('Gemini classification error:', err);
    // Fallback to mock on error
    return mockClassify(rawText);
  }
}
