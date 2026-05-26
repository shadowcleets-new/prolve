import { CATEGORIES } from './categories';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const isMock = !GEMINI_API_KEY || GEMINI_API_KEY.includes('your-');

const SYSTEM_PROMPT = `You are a high-precision data extraction engine for Prolve, an intelligence platform processing women's apparel signals in India.
Your objective is to analyze user-submitted signals (which may be in English, Hindi, Hinglish, or other Indian languages) and classify the apparel defect with high accuracy.

PRODUCT CATEGORIES: Kurtis & Tunics, Salwar Kameez Sets, Jeans & Denims, Western Tops & Shirts, Trousers & Skirts, Western Dresses, Activewear & Gym, Ethnic Fusion/Indo-Western, Maternity Wear, Lingerie & Shapewear, Sleep & Loungewear, Winterwear & Knits
ISSUE TYPES PER CATEGORY:
- Kurtis: fit, fabric, utility, durability, design, sizing, pricing, comfort, bleeding, shrinkage, buttons
- Salwar Kameez: fit, fabric, stitching, dupatta, design, durability, sizing, pricing, transparency, embroidery
- Jeans: fit, fabric, fading, stretch, pockets, waist, length, pricing, hardware, thigh_wear
- Western Tops: fit, transparency, length, buttons, fabric, neckline, sleeves, wrinkling
- Bottomwear: waist, length, pockets, pilling, transparency, zipper, lining, fit
- Dresses: length, zipper, lining, transparency, armhole, straps, neckline, fabric, creasing, sizing
- Activewear: fit, fabric, moisture, support, transparency, pockets, durability, pricing, elastic
- Ethnic Fusion: fit, fabric, attachment, weight, comfort, versatility, pricing
- Maternity: belly, nursing, stretch, growth, seams, breathability, style, fit
- Lingerie: straps, wire, support, elastic, visibility, breathability, hooks, sizing
- Sleepwear: softness, waistband, seams, breathability, shrinkage, durability, transparency, pockets
- Winterwear: pilling, itchiness, shape, warmth, hardware, shrinkage, weight, bulk

Respond ONLY with a valid JSON object (no markdown, no code fences):
{
  "detectedLanguage": "english|hindi|hinglish|bengali|tamil|telugu|other",
  "translatedText": "Precise English translation of the signal",
  "category": "one of: kurtis, salwar_kameez, jeans, western_tops, bottomwear, dresses, activewear, ethnic_fusion, maternity, lingerie, sleepwear, winterwear",
  "issueType": "one of the issue types for the detected category",
  "severity": "high|medium|low",
  "sentiment": "frustrated|angry|disappointed|annoyed|neutral|constructive",
  "confidence": 0.0 to 1.0,
  "suggestedTitle": "A concise, analytical summary of the defect (max 60 chars)"
}

DATA PRIVACY & COMPLIANCE:
If the user signal contains any personal identifiable information (PII) such as human names, email addresses, or phone numbers, you must replace them with "[REDACTED]" in your outputs, including "translatedText" and "suggestedTitle". Never expose PII in the output.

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
  elastic: ['elastic', 'loose', 'dhila', 'dhili', 'band', 'strap', 'hook', 'waistband'],
  fit: ['fit', 'fitting', 'tight', 'chhota', 'bada', 'badi', 'size', 'loose fit', 'baggy', 'shoulder', 'bust', 'hip', 'thigh', 'armhole'],
  fabric: ['fabric', 'kapda', 'material', 'cloth', 'rough', 'scratchy', 'irritation', 'skin', 'chiffon', 'silk', 'cotton', 'polyester', 'georgette', 'crepe', 'feel'],
  fading: ['fade', 'fading', 'color', 'colour', 'rang', 'dhul', 'wash'],
  shrinkage: ['shrink', 'shrinkage', 'sikud', 'chhota ho', 'small after wash'],
  utility: ['pocket', 'pockets', 'rakhein', 'rakho', 'utility', 'functional'],
  stitching: ['stitch', 'stitching', 'silai', 'seam', 'sewing', 'khul'],
  support: ['support', 'sahara', 'hold', 'bounce', 'uncomfortable', 'belly'],
  comfort: ['comfort', 'aaram', 'uncomfortable', 'irritation', 'chubh', 'khujli', 'softness', 'itchy'],
  sizing: ['sizing', 'size chart', 'inconsistent', 'alag alag', 'different', 'confusion'],
  transparency: ['transparent', 'see through', 'dikhta', 'dikhti', 'thin', 'squat-proof'],
  pricing: ['price', 'expensive', 'mehenga', 'mehengi', 'cost', 'paisa', 'value'],
  pockets: ['pocket', 'pockets', 'rakhein', 'rakho'],
  moisture: ['sweat', 'paseena', 'moisture', 'wet', 'geela', 'breathability'],
  neckline: ['neck', 'neckline', 'collar', 'gala'],
  print: ['print', 'design', 'pattern', 'dhul', 'uttar', 'embroidery'],
  waist: ['waist', 'kamar', 'belt', 'button', 'waistband'],
  length: ['length', 'lambi', 'chhoti', 'short', 'long', 'lambai'],
  stretch: ['stretch', 'shape', 'baggy', 'knee', 'retention'],
  dupatta: ['dupatta', 'dupatte', 'chunni', 'odhni'],
  availability: ['available', 'milta', 'milti', 'stock', 'out of stock'],
  bleeding: ['bleeding', 'color bleed', 'rang nikal', 'color mix'],
  buttons: ['button', 'buttons', 'fastener', 'clasp', 'hook', 'zipper', 'zip'],
  pilling: ['pilling', 'fuzz', 'fuzzing', 'bobbling', 'pilling'],
  wrinkling: ['wrinkle', 'wrinkling', 'crease', 'creasing'],
  warmth: ['warmth', 'winter', 'thand', 'cold', 'sweater', 'jacket'],
  nursing: ['nursing', 'breastfeed', 'feed', 'access'],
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
  if (lower.includes('jean') || lower.includes('denim')) { category = 'jeans'; }
  else if (lower.includes('kurti') || lower.includes('kurta')) { category = 'kurtis'; }
  else if (lower.includes('salwar') || lower.includes('kameez') || lower.includes('suit') || lower.includes('dupatta')) { category = 'salwar_kameez'; }
  else if (lower.includes('shirt') || lower.includes('top') || lower.includes('blouse')) { category = 'western_tops'; }
  else if (lower.includes('trouser') || lower.includes('pant') || lower.includes('skirt') || lower.includes('legging') || lower.includes('palazzo')) { category = 'bottomwear'; }
  else if (lower.includes('dress') || lower.includes('gown') || lower.includes('maxi')) { category = 'dresses'; }
  else if (lower.includes('active') || lower.includes('gym') || lower.includes('sport') || lower.includes('yoga') || lower.includes('bra')) { 
    if (lower.includes('bra') || lower.includes('underwear')) category = 'lingerie';
    else category = 'activewear';
  }
  else if (lower.includes('fusion') || lower.includes('indo') || lower.includes('traditional')) { category = 'ethnic_fusion'; }
  else if (lower.includes('maternity') || lower.includes('pregnant') || lower.includes('pregnancy') || lower.includes('nursing')) { category = 'maternity'; }
  else if (lower.includes('sleep') || lower.includes('night') || lower.includes('lounge') || lower.includes('pyjama')) { category = 'sleepwear'; }
  else if (lower.includes('winter') || lower.includes('sweater') || lower.includes('jacket') || lower.includes('knit') || lower.includes('wool')) { category = 'winterwear'; }

  // --- Issue type detection (overrides default) ---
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
    const validIssues = Object.keys(categoryData.issues);
    issueType = validIssues.includes('durability') ? 'durability' : (validIssues.includes('fit') ? 'fit' : validIssues[0] || 'other');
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

  if (lower.includes('toot') || lower.includes('break') || lower.includes('fatt')) suggestedTitle = `Structural Failure: Damage in ${catLabel}`;
  if (lower.includes('fade') || lower.includes('rang')) suggestedTitle = `Material Degradation: Color fading in ${catLabel}`;
  if (lower.includes('shrink') || lower.includes('sikud')) suggestedTitle = `Dimensional Instability: Shrinkage in ${catLabel}`;
  if (lower.includes('pocket')) suggestedTitle = `Utility Deficit: Missing functional pockets in ${catLabel}`;
  if (lower.includes('elastic') || lower.includes('dhila')) suggestedTitle = `Material Failure: Elastic deterioration in ${catLabel}`;

  // --- Generate mock translation for Hinglish ---
  let translatedText = text;
  if (detectedLanguage === 'hinglish') {
    translatedText = words.map(w => TRANSLATION_HINTS[w] || w).join(' ');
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

export function scrubPII(text) {
  if (!text) return '';
  let result = text;
  
  // 1. Email addresses
  const emailRegex = /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g;
  result = result.replace(emailRegex, '[REDACTED EMAIL]');

  // 2. Phone numbers (standard 10-digit Indian numbers, international codes, common separators)
  const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3,5}\)?[-.\s]?\d{3,5}[-.\s]?\d{4}\b/g;
  result = result.replace(phoneRegex, '[REDACTED PHONE]');
  
  const contiguousPhoneRegex = /\b[6-9]\d{9}\b/g;
  result = result.replace(contiguousPhoneRegex, '[REDACTED PHONE]');

  return result;
}

export async function classifyProblem(rawText) {
  const scrubbedText = scrubPII(rawText);
  if (isMock) {
    // Simulate network delay
    await new Promise(r => setTimeout(r, 800));
    return mockClassify(scrubbedText);
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ parts: [{ text: scrubbedText }] }],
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
