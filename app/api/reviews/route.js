import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 480;          // 2 to 8 lines ke liye exact token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Kareem Nawab Biryani, Maraimalai Nagar, Tamil Nadu)
   Address: 7, Vallal MGR Salai, Maraimalai Nagar, Tamil Nadu 603209
   Rating: 4.7★ | Family Restaurant | Open till 11:30 PM
   Specialties Analyzed from Google Profile & Storefront:
   1. Biryani & Signature Mandi Platters:
      - Aromatic basmati rice biryani with tender, well-spiced meat
      - Large communal mandi platters topped with grilled chicken pieces,
        white sauce, boiled eggs, cashews, carrots, radish and onions,
        served with red chutney and raita
   2. Unlimited Mandi Options:
      - Popular unlimited mandi dining experience for families & friend groups
   3. Tandoori, Grilled & Chinese Menu:
      - Juicy tandoori & grilled chicken starters alongside tasty Chinese dishes
   4. Family-Friendly Vibe & Late-Night Dining:
      - Welcoming family restaurant for group platter sharing, budget-friendly
        value and open late till 11:30 PM on Vallal MGR Salai, Maraimalai Nagar
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Kareem Nawab Biryani team';
const SHOP_WORD = 'family biryani and mandi restaurant';
const PRODUCT_WORD = 'biryani, communal mandi platters, unlimited mandi, tandoori grilled chicken or Chinese dishes';

// Dish & Menu Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'mandi|platter|platters|arabian|grilled chicken|white sauce|red chutney', w: 10, variants: [['Chicken Mandi Platter', 5], ['Grilled Chicken Mandi with White Sauce', 4]] },
  { n: 'unlimited|unlimited mandi|group platter|sharing',                          w: 10, variants: [['Unlimited Mandi', 5], ['Group Sharing Mandi Platter', 3]] },
  { n: 'biryani|dum biryani|chicken biryani|mutton biryani|basmati',             w: 10, variants: [['Kareem Nawab Biryani', 5], ['Aromatic Basmati Biryani', 4]] },
  { n: 'tandoori|grill|grilled|tikka|starter|starters',                          w: 8,  variants: [['Tandoori & Grilled Chicken', 4], ['Tandoori Starters', 3]] },
  { n: 'chinese|fried rice|noodles|manchurian|chilli chicken',                   w: 7,  variants: [['Chinese Starters & Fried Rice', 3], ['Indo-Chinese Dishes', 2]] },
];

// Dedicated Local SEO Keywords covering Maraimalai Nagar, Vallal MGR Salai & Chengalpattu/Chennai belt
const SEO_KEYWORDS = [
  'best biryani in Maraimalai Nagar',
  'Kareem Nawab Biryani Maraimalai Nagar',
  'best mandi restaurant in Maraimalai Nagar',
  'unlimited mandi in Maraimalai Nagar Tamil Nadu',
  'family restaurant on Vallal MGR Salai',
  'chicken mandi platter in Maraimalai Nagar',
  'best Arabian mandi near Chengalpattu',
  'biryani and tandoori restaurant in Maraimalai Nagar',
  'late night biryani spot in Maraimalai Nagar',
  'affordable family restaurant in Maraimalai Nagar',
  'grilled chicken mandi in Maraimalai Nagar 603209',
  'best group dining spot in Maraimalai Nagar',
  'tandoori and Chinese restaurant on Vallal MGR Salai',
  'aromatic basmati biryani in Maraimalai Nagar',
  'top rated mandi biryani in Maraimalai Nagar',
  'best dinner restaurant in Maraimalai Nagar Tamil Nadu',
  'mandi platter with white sauce and red chutney',
  'trusted family biryani spot in Maraimalai Nagar',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — covering 100% of Biryani, Mandi, Tandoori, Chinese & Dining
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient location: easy to spot at 7, Vallal MGR Salai in Maraimalai Nagar, Tamil Nadu — a great stop for local families, students and office groups',
    must: /maraimalai|mgr salai|vallal|chengalpattu|tamil nadu|603209|location|easy to find|spot|reach|area/i,
  },
  biryani: {
    id: 'biryani',
    text: 'flavorful aromatic biryani: fragrant long-grain basmati rice paired with juicy, tender meat and balanced spices that taste rich without feeling overly oily',
    must: /biryani|basmati|rice|spices|masala|tender|juicy|flavour|flavor|aromatic|taste|tasty/i,
  },
  mandi_platters: {
    id: 'mandi_platters',
    text: 'loaded communal mandi platters: generous mandi platters topped with grilled chicken pieces, creamy white sauce, boiled eggs, cashews and fresh veggies, served with tangy red chutney and raita',
    must: /mandi|platter|platters|grilled|white sauce|mayo|egg|cashew|chutney|raita|topped|sharing/i,
  },
  unlimited_mandi: {
    id: 'unlimited_mandi',
    text: 'unlimited mandi experience: super filling unlimited mandi option with fragrant rice and tender meat that makes group dinners totally worth it',
    must: /unlimited|mandi|refill|filling|platter|rice|tender|meat|group|worth|feast/i,
  },
  tandoori_grilled: {
    id: 'tandoori_grilled',
    text: 'tandoori and grilled items: smoky, well-marinated grilled chicken and tandoori starters cooked juicy inside and crisp outside',
    must: /tandoori|grill|grilled|smoky|marinat|juicy|chicken|starter|starters|tikka|cooked/i,
  },
  chinese_dishes: {
    id: 'chinese_dishes',
    text: 'tasty Chinese options: flavorful Chinese starters and dishes alongside biryani and mandi so everyone in the family has plenty of choice',
    must: /chinese|fried rice|noodles|starter|starters|menu|variety|options|choice|dishes/i,
  },
  family_group_vibe: {
    id: 'family_group_vibe',
    text: 'welcoming family and group dining atmosphere: comfortable seating designed for families and friend groups to sit together and share big mandi platters casually',
    must: /family|families|group|groups|friends|platter|share|sharing|seating|atmosphere|vibe|casual|dinner/i,
  },
  meat_rice_quality: {
    id: 'meat_rice_quality',
    text: 'tender meat and fragrant basmati rice quality: soft, fall-off-the-bone chicken/meat with fluffy aromatic rice and fresh accompaniments',
    must: /tender|soft|juicy|meat|chicken|basmati|rice|fluffy|fresh|quality|cooked/i,
  },
  budget_value: {
    id: 'budget_value',
    text: 'pocket-friendly value and generous portions: filling platters and fair pricing that feel great for college friends and family outings (do not mention exact rupee amounts)',
    must: /price|pricing|budget|pocket|value|worth|reasonable|fair|affordable|portion|portions|quantity/i,
  },
  late_night: {
    id: 'late_night',
    text: 'convenient late-evening timings: open till 11:30 PM, making it a dependable dinner spot in Maraimalai Nagar even after late work shifts or travel',
    must: /11:30|11\.30|late|night|dinner|evening|open|timing|timings|shift|hungry/i,
  },
  helpful_staff: {
    id: 'helpful_staff',
    text: 'warm, polite service: attentive staff who serve hot platters promptly, refill chutneys/sauces gladly and keep the dining experience relaxed',
    must: /staff|service|team|polite|friendly|helpful|quick|fast|prompt|attentive|warm|welcoming/i,
  },
  repeat: {
    id: 'repeat',
    text: 'regular favourite dining spot: visited more than once with friends or family and the biryani and mandi taste stays consistently satisfying',
    must: /again|regular|always|often|repeat|friends|family|consistent|favourite|favorite|recommend/i,
  },
};

// Frontend kareem-nawab-biryani/app/page.js ke exact chip labels (bilkul same rahenge)
const CHIPS = {
  'Biryani': {
    id: 'chip_biryani',
    text: 'aromatic basmati biryani with tender meat and rich, balanced spices',
    must: /biryani|basmati|rice|spices|tender|juicy|flavour|flavor|taste/i,
  },
  'Mandi Platters': {
    id: 'chip_mandi',
    text: 'large communal mandi platters topped with grilled chicken, white sauce, boiled eggs, cashews, red chutney and raita',
    must: /mandi|platter|platters|grilled|white sauce|chutney|raita|egg|cashew/i,
  },
  'Unlimited Mandi': {
    id: 'chip_unlimited',
    text: 'filling unlimited mandi options with fragrant basmati rice and tender meat',
    must: /unlimited|mandi|rice|tender|filling|feast|worth/i,
  },
  'Tandoori & Grilled': {
    id: 'chip_tandoori',
    text: 'smoky, juicy tandoori and grilled chicken dishes cooked fresh',
    must: /tandoori|grill|grilled|smoky|juicy|chicken|starter|starters/i,
  },
  'Chinese Dishes': {
    id: 'chip_chinese',
    text: 'tasty Chinese starters and dishes alongside biryani and mandi',
    must: /chinese|fried rice|noodles|starter|starters|dishes|variety/i,
  },
  'Family & Group Dining': {
    id: 'chip_family',
    text: 'welcoming family restaurant where groups and families share big mandi platters together',
    must: /family|families|group|groups|friends|share|sharing|seating|dinner|vibe/i,
  },
  'Tender Meat & Rice': {
    id: 'chip_quality',
    text: 'soft, tender meat paired with fluffy aromatic basmati rice and fresh sides',
    must: /tender|soft|juicy|meat|chicken|basmati|rice|fresh|quality/i,
  },
  'Budget Friendly': {
    id: 'chip_budget',
    text: 'pocket-friendly pricing and generous portions offering great value for money',
    must: /price|pricing|budget|pocket|value|worth|reasonable|fair|affordable|portion|quantity/i,
  },
  'Open Till 11:30 PM': {
    id: 'chip_late_night',
    text: 'convenient late dinner hours open till 11:30 PM in Maraimalai Nagar',
    must: /11:30|11\.30|late|night|dinner|evening|open|timing|timings/i,
  },
  'Helpful Staff': {
    id: 'chip_staff',
    text: 'polite, attentive staff and quick service for hot platters and chutneys',
    must: /staff|service|team|polite|friendly|helpful|quick|fast|prompt/i,
  },
  'Maraimalai Nagar': {
    id: 'chip_location',
    text: 'easy-to-reach location at 7, Vallal MGR Salai, Maraimalai Nagar, Tamil Nadu',
    must: /maraimalai|mgr salai|vallal|chengalpattu|tamil nadu|location|area|spot/i,
  },
};

const ALL_TOPICS = [
  'location', 'biryani', 'mandi_platters', 'unlimited_mandi', 'tandoori_grilled',
  'chinese_dishes', 'family_group_vibe', 'meat_rice_quality', 'budget_value',
  'late_night', 'helpful_staff', 'repeat',
];

// Socio-Economic Class Matrix (Maraimalai Nagar / Chengalpattu / SRM / Industrial belt diners)
const PERSONAS = [
  { id: 'family_dinner', cls: 'upper', text: 'a family diner from Maraimalai Nagar sharing a big communal mandi platter and biryani with parents and kids, warm and appreciative tone' },
  { id: 'college_group', cls: 'middle', text: 'a group of college students from nearby SRM / Maraimalai Nagar belt who came for unlimited mandi and grilled chicken, lively, genuine and casual tone' },
  { id: 'local_resident', cls: 'mass', text: 'a local resident from Maraimalai Nagar, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'office_colleagues', cls: 'upper', text: 'a working professional from Maraimalai Nagar industrial/IT belt stopping by for a late dinner with colleagues, crisp, clear and satisfied tone' },
  { id: 'mandi_foodie', cls: 'middle', text: 'a food lover who saw local vlogs about Kareem Nawab unlimited mandi and visited Vallal MGR Salai to try it, genuinely pleased with the taste and white sauce/red chutney' },
  { id: 'late_traveller', cls: 'middle', text: 'someone passing through Maraimalai Nagar late in the evening who was glad to find hot biryani and tandoori open till 11:30 PM, relieved and honest' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense foodie, few words, says only what tasted good' },
  { id: 'regular', cls: 'middle', text: 'a regular guest who visits often for consistent biryani, mandi platters and friendly service, trusting tone' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like biryani, mandi, platter, grilled chicken, white sauce, family',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with what you ordered (biryani, chicken mandi platter, unlimited mandi, tandoori or Chinese)',
  'start with visiting Vallal MGR Salai in Maraimalai Nagar with family or friends',
  'start with the aroma of the basmati rice and tender grilled chicken on the mandi platter',
  'start with trying their unlimited mandi option after hearing the local buzz',
  'start with the warm family-friendly vibe and big sharing platters',
  'start in the middle of a thought, casually',
  'start with stopping by for a late dinner open till 11:30 PM',
  'start with your plain verdict in your own words',
];

// Middle-Part Story Diversity: beech ka flow har review me alag rahe
const MIDDLE_FLOWS = [
  'mention how well the grilled chicken, creamy white sauce, cashews, boiled eggs, red chutney and raita came together on the mandi platter',
  'highlight how aromatic and fluffy the basmati rice was paired with soft, juicy meat',
  'describe how fun and filling it was to share an unlimited mandi or big platter with friends and family',
  'talk about the variety across biryani, mandi, tandoori and Chinese dishes with pocket-friendly portions',
  'focus on the polite, quick service and comfortable family seating open late till 11:30 PM',
];

const ENDINGS = [
  'end with a small heartfelt thanks to the team',
  'end by saying you would recommend Kareem Nawab Biryani to friends and families in Maraimalai Nagar',
  'end by saying you will definitely visit again for another mandi feast',
  'end with a short plain remark about leaving full and happy',
  'end with one line about it being a go-to biryani and mandi spot on Vallal MGR Salai',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You shared a large grilled chicken mandi platter with white sauce, red chutney and raita.',
  'You tried their unlimited mandi option with friends.',
  'You ordered aromatic biryani along with tandoori chicken for family dinner.',
  'You visited late evening around 10:30 PM and enjoyed hot biryani and Chinese starters.',
  'You came with family for a weekend dinner and tried both biryani and mandi.',
];

// 2 crisp tone samples per language (input tokens bachane ke liye concise rakha hai)
const EXAMPLES = {
  ENGLISH: [
    'Visited Vallal MGR Salai in Maraimalai Nagar with friends for their mandi platter, the grilled chicken was super tender and the white sauce with red chutney elevated every bite.',
    'Warm family restaurant with aromatic basmati biryani, filling unlimited mandi options and polite staff, great dinner spot open late till 11:30 PM',
  ],
  HINGLISH: [
    'maraimalai nagar me friends ke saath mandi platter try karne gaye the, grilled chicken ekdum tender tha aur white sauce aur red chutney ka taste kamaal laga.',
    'biryani aur unlimited mandi dono kaafi filling aur tasty mile, family ke saath dinner karne ke liye badhiya jagah hai aur 11:30 pm tak khuli rehti hai',
  ],
};

/* =====================================================================
   ENGINE  (Locked Core Engine — English & Hinglish)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- 60-20-20 Weighted Random Length System (2 to 8 Lines) ---- */
const LENGTHS = [
  { w: 10, lines: 2, min: 13, max: 21, rule: 'TWO lines, about 14 to 20 words' },
  { w: 10, lines: 3, min: 21, max: 31, rule: 'THREE lines, about 22 to 30 words' },
  { w: 32, lines: 4, min: 30, max: 42, rule: 'FOUR lines, about 32 to 40 words' },
  { w: 28, lines: 5, min: 40, max: 54, rule: 'FIVE lines, about 42 to 52 words' },
  { w: 9,  lines: 6, min: 50, max: 66, rule: 'SIX lines, about 52 to 64 words' },
  { w: 7,  lines: 7, min: 58, max: 78, rule: 'SEVEN lines, about 60 to 75 words' },
  { w: 4,  lines: 8, min: 66, max: 90, rule: 'EIGHT lines, about 68 to 86 words' },
];

function chooseLength(recent, minLines = 2) {
  const lastTwo = recent.map((r) => r.lines).filter(Boolean).slice(-2);
  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  const fresh = pool.filter((x) => !lastTwo.includes(x.lines));
  if (fresh.length) pool = fresh;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Customer ne jo chips chune unhe random order me shuffle karke lo
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 3);
  return shuffle(valid).map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = SEO_KEYWORDS.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : SEO_KEYWORDS);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'khana', 'khaana', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'kareem', 'nawab', 'biryani', 'mandi', 'maraimalai', 'nagar', 'vallal', 'mgr', 'salai',
  'tamil', 'nadu', 'restaurant', 'family', 'platter', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 50-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true; // Strict 36% similarity limit across last 120 reviews
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35; // 5 minute me 35 requests allowed
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (English & Hinglish) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || '').slice(0, 120);
  const category = String(body.category || '').slice(0, 200);
  const description = String(body.description || '').slice(0, 600);
  const city = String(body.city || '').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const hasDishChip = chips.some((c) =>
    ['chip_biryani', 'chip_mandi', 'chip_unlimited', 'chip_tandoori', 'chip_chinese'].includes(c.id)
  );
  const picked = !hasDishChip && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const minLines = chips.length >= 3 ? 4 : 2;
  const length = chooseLength(recent, minLines);
  const persona = choosePersona(recent);

  const primaryTopic = chips.length
    ? { id: chips[0].id, text: chips[0].text, must: chips[0].must }
    : chooseTopic(recent);
  const extraChips = chips.slice(1);

  let bonusTopic = null;
  if (!extraChips.length && length.lines >= 4 && chance(0.65)) {
    const candidate = chooseTopic([...recent, { topic: primaryTopic.id }]);
    if (candidate.id !== primaryTopic.id) bonusTopic = candidate;
  }

  const opener = chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real diners typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = length.lines >= 3 && chance(0.5) ? pick(BUYER_LINES) + ' ' : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const seo = chooseKeyword(recent);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like an Indian foodie on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Food/menu/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You dined at this ${SHOP_WORD} for ${PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- Main topic: ${primaryTopic.text}.
${extraChips.length ? `- ALSO cover these selected points: ${extraChips.map((c) => c.text).join('; ')}.` : bonusTopic ? `- Also weave in a short natural mention of ${bonusTopic.text}.` : '- Keep it focused on the main topic.'}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : ''}
- Length: ${length.rule}. Stay strictly inside this word count.
- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.
${mentionName ? `- Mention "${businessName}" once naturally.` : '- Do not repeat the full restaurant name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human diner praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- No fake facts: no other restaurant names, no exact rupee prices or bill totals, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 5) {
      review = trimToLimit(review, length.max + 3, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxAllowed = length.max + (strict ? 8 : 16);
    const minAllowed = Math.floor(length.min * (strict ? 0.72 : 0.60));

    if (words > maxAllowed) return { ok: false, error: 'Review too long.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
