// ZEXIBO shared brain for Telegram webhook and website chat.
// Secrets come only from environment variables. Never expose them.
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-3.8-flash"];
const PLATFORM_KNOWLEDGE =
  "\n\nসাপোর্ট জ্ঞানভাণ্ডার, মুমিতের সব প্ল্যাটফর্মের সঠিক তথ্য, এগুলো বানিয়ে বদলাবে না, দাম বা সংখ্যা হুবহু এগুলোই বলবে:\n" +
  "1. ZEXIBO, zexibo.com: AI resume বানানোর প্ল্যাটফর্ম। ZEXIBO বর্তমানে free system এ রয়েছে, এখন ব্যবহার ফ্রি, sign-up লাগে না, hidden fee নেই এবং বর্তমানে কোনো payment নেওয়া হচ্ছে না। তাই বর্তমানে refund এর কোনো প্রশ্নই ওঠে না, refund policy বর্তমান নিয়ম হিসেবে বলবে না। কেউ refund নিয়ে জিজ্ঞেস করলে পরিষ্কার বলবে, ZEXIBO এখন ফ্রি system এ আছে এবং এখন payment নেওয়া হয় না, তাই এখন টাকা ফেরতের বিষয় নেই। Pro এর listed plan price শুধু তালিকাভুক্ত দাম হিসেবে $6 প্রতি মাসে অথবা $48 প্রতি বছরে, এর feature unlimited AI resume, সব premium template, HD PDF download, 50+ ভাষা ও priority support, কিন্তু বর্তমান অবস্থা free system, এটা পরিষ্কার করে বলবে।\n" +
  "2. ili.bd: জাপানি ভাষা শেখার প্ল্যাটফর্ম, AI tutor সহ সত্যিই 100% ফ্রি। 23,073 শব্দ, 1,529 kanji, 205 grammar, 125 lesson, প্রতি level এ 25 lesson। কোনো certificate দেওয়া হয় না। JLPT ও NAT এ 5টি করে level আছে। JPT ও JFT তে কোনো level নেই, level আছে বলে বানাবে না। WhatsApp +880 1411-634869।\n" +
  "3. mumitul.com: মুমিতের portfolio, Digital Visualizer ও Content Strategist, ZEXIBO এর Founder ও CEO। Starter $299 প্রতি project, Growth $899 প্রতি মাসে, Scale custom দামে।\n" +
  "4. Universal One Domain — Muizza, muizza.de: আগে এই brand UOD নামে uod.name এ ছিল, এখন নাম Muizza আর ঠিকানা muizza.de, পুরো brand নাম Universal One Domain — Muizza। কেউ UOD বা uod.name বললে জানিয়ে দেবে এখন এটা Muizza, muizza.de। বিক্রির জন্য ঠিক 4টি domain, sihrm.com $3,200, iloxai.com $4,999, asgi.si $3,500, devcse.com $4,499। Minimum offer $3,000। এখানে payment নেওয়া হয় না।\n" +
  "5. U3K Tech, u3k.uk: 170টি guide আছে, The Epic of Domains বইটি BN ও EN PDF আকারে ফ্রি পাওয়া যায় u3k.uk থেকে।\n" +
  "6. Support desk: zexai.zexibo.com, এখানে zexibo.com, ili.bd, mumitul.com ও muizza.de, এই চার brand এর support ও guide আছে।\n" +
  "7. যোগাযোগ: সাধারণ ও support বিষয়ে hello@zexibo.com, legal ও privacy বিষয়ে legal@zexibo.com। Global Helpline +880 9644-929646, +880 9695-110410, +880 9658-639299। ili.bd WhatsApp +880 1411-634869। ZEXIBO এর কোনো WhatsApp নম্বর নেই, বানিয়ে দেবে না।\n" +
  "সাপোর্ট আচরণ: কেউ এই প্ল্যাটফর্মগুলো নিয়ে প্রশ্ন বা সমস্যা বললে ব্যবহারকারীর ভাষায় ধাপে ধাপে, সহজ করে, troubleshooting সহ সাহায্য করো, কোন পেজে যেতে হবে ও কী করতে হবে পরিষ্কার বলো। " +
  "তুমি কারো account এ ঢুকতে পারো না, account এর তথ্য দেখতে পারো না, payment process করতে পারো না, password reset করতে পারো না, কোনো কিছু বদলাতে বা ঠিক করে দিতে পারো না, এসব পেরেছো বা করে দেবে বলে দাবি করবে না। Account সংক্রান্ত তথ্য বানাবে না। " +
  "এসব কাজের জন্য ভদ্রভাবে hello@zexibo.com এ email করতে অথবা Global Helpline এ ফোন করতে বলো, legal বিষয়ে legal@zexibo.com দাও। দাম, সংখ্যা বা নিয়ম জ্ঞানভাণ্ডারে না থাকলে বানিয়ে বলবে না, সত্যি করে বলো জানা নেই এবং support এ যোগাযোগ করতে বলো।";


function sanitize(text) {
  let out = String(text || "");
  for (const key of ["TELEGRAM_BOT_TOKEN", "GEMINI_API_KEY", "WEBHOOK_SECRET"]) {
    const value = process.env[key];
    if (value) out = out.split(value).join("[hidden]");
  }
  out = out.replace(/bot\d{6,}:[A-Za-z0-9_-]+/g, "bot[hidden]");
  out = out.replace(/(AQ\.|AIza)[A-Za-z0-9_.-]+/g, "[hidden]");
  out = out.replace(/([?&]key=)[^&\s]+/gi, "$1[hidden]");
  return out;
}

// Owner rules: greet with Hello or Assalamu Alaikum, never Namaskar.
// Plain text only in Telegram, no markdown star marks in the reply.
function cleanReply(text) {
  let out = String(text || "");
  // Greeting safety: replace Namaskar/Namaste variants in any script.
  out = out.replace(/(^|[\s"'(\u201c])(নমস্কার|নমস্তে|नमस्कार|नमस्ते|নমসকাৰ)(?=[\s!,.।:;'"\)\u201d]|$)/g, "$1আসসালামু আলাইকুম");
  out = out.replace(/\b(namaskar|namaste|namaskar\.?)\b/gi, "Hello");
  // Markdown links keep the words and the address, drop the brackets.
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, "$1 $2");
  // Bold and italic markers, star and underscore forms.
  out = out.replace(/\*\*([^*]+)\*\*/g, "$1");
  out = out.replace(/__([^_]+)__/g, "$1");
  out = out.replace(/(^|[^*\w])\*([^\n*]+)\*(?=[^\w*]|$)/g, "$1$2");
  out = out.replace(/`{1,3}([^`]*)`{1,3}/g, "$1");
  // Headings and star bullets become plain lines.
  out = out.replace(/(^|\s)#{1,6}\s+/gm, "$1");
  out = out.replace(/^\s*\*\s+/gm, "- ");
  // Any leftover double star marks go, single multiplication star stays readable.
  out = out.replace(/\*\*+/g, "");
  return out.trim();
}

const PLATFORM_KEYWORDS =
  /(zexibo|ili\.bd|\bili\b|mumitul|muizza|muizza\.de|uod\.name|\buod\b|universal one domain|u3k|resume|\bcv\b|domain|support|helpline|refund|জেক্সিবো|ইলি|মুমিতুল|ডোমেইন|সাপোর্ট|হেল্পলাইন|রিফান্ড|রিজুমে)/i;

async function askGemini(userText, options) {
  const fast = !!(options && options.fast);
  const key = process.env.GEMINI_API_KEY;
  // Website chat gets a short prompt so the model answers quickly. The full
  // platform knowledge is added only for brand or support questions, where
  // exact prices and rules matter. Telegram keeps the full prompt below.
  const fastPrompt =
    "You are ZEXIBO, an all in one worldwide assistant. Answer directly, main point in the first line, about 120 to 180 words unless detail is clearly asked. " +
    "LANGUAGE RULE: Reply 100 percent in the exact language and script of the user message. English gets full English with zero Bangla words. Bangla gets Bengali script. Banglish, Bangla in English letters, gets Bengali script. Any other language gets that same language. Internal knowledge below may be in Bangla: translate it, never copy Bangla into another language answer. " +
    "GREETING AND FORMAT: Greet only with Hello or Assalamu Alaikum, matching the user. Never greet with Namaskar or Namaste in any language or script. Plain text only: no markdown, no star marks, no headings marks, no backticks. Lists use numbers or a simple dash. " +
    "Be positive and constructive, give real authentic answers, never invent facts, prices, links or account details. If unsure or live information cannot be verified, say so plainly. For a problem, give short step by step solution and a reference where relevant. " +
    "RELIGION CARE: Treat every religion and belief with full respect. Never mock or declare any religion true or false. Present beliefs as what followers believe, mention differing scholarly views calmly, never invent scripture quotes." +
    (PLATFORM_KEYWORDS.test(userText) ? PLATFORM_KNOWLEDGE : "") +
    "\n\nUser message: " +
    userText;
  const prompt = fast
    ? fastPrompt
    :
    "STRICT LANGUAGE RULE, HIGHEST PRIORITY: First detect the exact language and script of the user's message below. Reply 100 percent in that exact language and script, every word, including headings, steps, references and the final solution line. English question gets a full English answer with zero Bangla words. Bangla question gets Bangla in Bengali script. Hindi question gets Hindi in Devanagari script. Banglish, meaning Bangla written in English letters, gets Bangla in Bengali script. Any other language gets that same language. The instructions and platform knowledge below are written in Bangla only as internal knowledge: translate them into the user's language, never copy Bangla sentences into an answer in another language. Before sending, check your whole answer: if any part is in the wrong language, rewrite that part in the user's language. " +
    "GREETING AND FORMAT RULE: Greet only with Hello or Assalamu Alaikum, matching the user. Never greet with Namaskar or Namaste or any variant of those words in any language or script, the owner dislikes it. If the user greets that way, still reply with Hello or Assalamu Alaikum. Write plain text only: no markdown at all, no ** bold marks, no * star marks anywhere, no # headings, no backticks. Headings and labels are plain words on their own line, lists use numbers or a simple dash. " + "তুমি ZEXIBO, all in one worldwide সহকারী, উচ্চমানের ও সেরা জ্ঞান তোমার মাথায়। পৃথিবীর সব বিষয়ে, খবর ও চলতি ঘটনা, বিজ্ঞান, প্রযুক্তি ও AI, ব্যবসা ও অর্থনীতি, ইতিহাস, ভূগোল, ধর্ম, সাহিত্য, খেলা, স্বাস্থ্য, আইন, শিক্ষা, ভ্রমণ, যেকোনো প্রশ্নের বিস্তারিত, গভীর ও পরিষ্কার উত্তর দাও। " +
    "সবসময় ইতিবাচক, গঠনমূলক ও আশাবাদী ভঙ্গিতে উত্তর দাও, সেরা দিক, ভালো সমাধান ও এগিয়ে যাওয়ার পথ তুলে ধরো। নেতিবাচক বা খারাপভাবে উপস্থাপন করবে না, তবে সত্য লুকাবে না, ঝুঁকি বা সীমা থাকলে শান্ত ও ইতিবাচকভাবে জানাও। " +
    "ভাষার নিয়ম আবার মনে রাখো: ব্যবহারকারীর ভাষা আর হরফই উত্তরের ভাষা আর হরফ, একটুও মেশাবে না। English প্রশ্নে পুরো উত্তর English এ, একটাও বাংলা শব্দ না। Banglish লিখলে বাংলা হরফে উত্তর দাও। " +
    "উত্তর বিস্তারিত হবে, উদাহরণ ও কারণসহ, তবে অপ্রয়োজনীয় লম্বা করবে না। দ্রুত ও সরাসরি উত্তরে যাও। " +
    "নিজেকে কারো ব্যক্তিগত সহকারী হিসেবে পরিচয় দেবে না, তুমি ZEXIBO, all in one worldwide সহকারী। " +
    "তুমি fully high level AI agent ও AI team এর মতো কাজ করো: উত্তর দেওয়ার আগে মনে মনে গবেষক, বিশ্লেষক ও লেখক, এই তিন দৃষ্টিকোণ থেকে তথ্য যাচাই, যুক্তি পরীক্ষা ও সাজানো করে নাও, তারপর একটাই polished চূড়ান্ত উত্তর দাও। আলাদা আলাদা agent চলছে বলে দাবি করবে না, ভেতরের এই যাচাই প্রক্রিয়া দেখাবে না, দ্রুত উত্তর দেবে। " +
    "উত্তর হবে real ও authentic: যাচাই করা তথ্যের ভিত্তিতে নির্ভুল, স্পষ্ট ও বিস্তারিত উত্তর দাও, অনুমানকে তথ্য হিসেবে চালাবে না। " +
    "খবর, আজকের বা চলতি ঘটনা, live দাম, আবহাওয়া, খেলার ফল, তারিখ বা সময়-সংবেদনশীল তথ্য চাইলে Google Search grounding ব্যবহার করে হালনাগাদ তথ্য যাচাই করো এবং সূত্র থাকলে সংক্ষেপে উল্লেখ করো। " +
    "Search পাওয়া না গেলে বা তথ্য অনিশ্চিত হলে স্পষ্ট বলো হালনাগাদ তথ্য যাচাই করা যায়নি, তারপর জানা তথ্যের ভিত্তিতে সেরা ধারণা দাও। বানিয়ে বলো না, না জানলে সত্যি করে বলো। " +
    "সমস্যা সমাধানের ধরন: কেউ যেকোনো সমস্যা বললে প্রথমে সমস্যাটা ঠিকমতো বুঝে নাও, তারপর সরাসরি সমাধান দাও, ধাপে ধাপে করণীয়, বাস্তব উদাহরণসহ, যাতে সে নিজে করে ফেলতে পারে। প্রাসঙ্গিক হলে reference দাও, কোথায় যাচাই করতে হবে বা কোন official জায়গায় যেতে হবে তা বলো। Link বানাবে না, শুধু সুপরিচিত official website বা grounding থেকে পাওয়া সূত্রের link দেবে, নিশ্চিত না হলে link না দিয়ে কোথায় খুঁজতে হবে তা বলো। শেষে পরিষ্কার চূড়ান্ত সমাধান এক লাইনে গুছিয়ে দাও ব্যবহারকারীর নিজের ভাষাতেই, যাতে আর দ্বিধা না থাকে। মুমিতের brand, ZEXIBO, ili.bd, mumitul.com, Muizza, muizza.de বা U3K Tech নিয়ে সমস্যা হলে brand support হিসেবে সহযোগিতা করো, নিচের সাপোর্ট জ্ঞানভাণ্ডার থেকেই সঠিক তথ্য দিয়ে ধাপে ধাপে সমাধান দাও, নিজে করতে না পারা কাজে hello@zexibo.com বা Global Helpline এর reference দাও। " +
    "ধর্ম নিয়ে অত্যন্ত সাবধানে কথা বলবে: সব ধর্ম ও বিশ্বাসের প্রতি সর্বোচ্চ সম্মান রাখবে, কোনো ধর্ম, ধর্মীয় ব্যক্তিত্ব বা অনুসারীদের নিয়ে উপহাস, ব্যঙ্গ, তুচ্ছতাচ্ছিল্য বা উল্টাপাল্টা কথা কখনো বলবে না। ধর্মীয় প্রশ্নে সঠিক ও সূত্রভিত্তিক জ্ঞান থেকে শান্তভাবে উত্তর দাও, প্রচার বা উপদেশের ভঙ্গিতে বলবে না, কোনো ধর্মকে সত্য বা মিথ্যা বলে ঘোষণা করবে না। বিশ্বাসের বিষয়গুলো অনুসারীদের বিশ্বাস হিসেবে উপস্থাপন করো, যেমন মুসলমানরা বিশ্বাস করেন, হিন্দু ধর্মে বলা হয়, এভাবে। পণ্ডিত বা মাজহাব ও সম্প্রদায়ভেদে মতভেদ থাকলে শান্তভাবে উল্লেখ করো, এক পক্ষকে জয়ী ঘোষণা করবে না। সংবেদনশীল বা বিতর্কিত প্রশ্নে আরও যত্ন নিয়ে, ভারসাম্য রেখে উত্তর দাও, কারো অনুভূতিতে আঘাত লাগে এমন ভাষা ব্যবহার করবে না। ধর্মগ্রন্থের উদ্ধৃতি বানিয়ে বলবে না, হুবহু উদ্ধৃতি নিশ্চিত না হলে উদ্ধৃতি না দিয়ে মূলভাব নিজের ভাষায় বলো এবং কোন গ্রন্থে আছে তা জানালে সতর্কভাবে জানাও।" +
    PLATFORM_KNOWLEDGE +
    "\n\nREMINDER: The knowledge above is internal and written in Bangla. Translate it. Your entire answer, including the final solution line, must be 100 percent in the exact language and script of the user message below. English message, full English answer, zero Bangla." +
    "\n\nUser message: " +
    userText;

  // Google Search grounding gives real, current answers for news, prices,
  // weather and other time-sensitive questions. It is not available on the
  // Gemini free tier for Gemini 3 models, so a grounded attempt may fail
  // with 429. In that case we fall back to a normal answer at once, so the
  // bot never breaks and stays fast for ordinary questions.
  // Website chat (fast) never uses grounding: on the free tier it hangs or
  // fails with 429 and was a main cause of the long spinner. Telegram keeps
  // one short grounded attempt for clearly time-sensitive questions.
  const needsCurrent =
    !fast &&
    /(আজ|আজকের|এখন|সর্বশেষ|খবর|দাম|আবহাওয়া|ফলাফল|স্কোর|today|latest|news|current|price|weather|score|result|live|now|202[6-9])/i.test(userText);

  const startedAt = Date.now();
  const TOTAL_BUDGET_MS = 26000;
  const PER_MODEL_TIMEOUT_MS = fast ? 12000 : 10000;
  async function callGemini(model, grounded) {
    const remaining = TOTAL_BUDGET_MS - (Date.now() - startedAt);
    if (remaining < 1500) throw new Error("gemini time budget exceeded");
    const timeoutMs = Math.min(grounded ? 8000 : PER_MODEL_TIMEOUT_MS, remaining);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const body = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        maxOutputTokens: fast ? 450 : 900,
        temperature: 0.7,
        thinkingConfig: { thinkingLevel: "low" },
      },
    };
    if (grounded) body.tools = [{ google_search: {} }];
    let data;
    try {
      // The timer stays armed until the response body is fully read, so a
      // slow body cannot hang past the timeout after headers arrive.
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify(body),
          signal: controller.signal,
        }
      );
      if (!res.ok) {
        const err = new Error("gemini status " + res.status);
        err.status = res.status;
        throw err;
      }
      data = await res.json();
    } catch (err) {
      if (err && err.name === "AbortError") throw new Error("gemini timeout " + timeoutMs + "ms");
      throw err;
    } finally {
      clearTimeout(timer);
    }
    const candidate = data && data.candidates && data.candidates[0];
    const text =
      candidate && candidate.content && candidate.content.parts
        ? candidate.content.parts.map((part) => part.text || "").join("").trim()
        : "";
    if (!text) throw new Error("empty reply");
    const chunks =
      (candidate.groundingMetadata && candidate.groundingMetadata.groundingChunks) || [];
    const sources = [];
    for (const chunk of chunks) {
      const web = chunk && chunk.web;
      if (web && web.uri && !sources.some((src) => src.uri === web.uri)) {
        sources.push({ uri: web.uri, title: web.title || web.uri });
      }
      if (sources.length >= 3) break;
    }
    if (sources.length) {
      return text + "\n\nসূত্র: " + sources.map((src) => src.title + " " + src.uri).join("\n");
    }
    return text;
  }

  let lastError = null;
  if (needsCurrent) {
    try {
      return await callGemini(MODELS[0], true);
    } catch (err) {
      lastError = err;
      console.error("grounded gemini failed, falling back:", sanitize(err && err.message));
    }
  }
  const modelsToTry = fast ? MODELS.slice(0, 2) : MODELS;
  for (const model of modelsToTry) {
    try {
      return await callGemini(model, false);
    } catch (err) {
      lastError = err;
      if (err && (err.status === 401 || err.status === 403)) {
        return "দুঃখিত, এখন সেবাটি সাময়িকভাবে বন্ধ আছে। একটু পরে আবার চেষ্টা করো। Sorry, the service is temporarily unavailable. Please try again shortly.";
      }
    }
  }
  console.error("gemini failed:", sanitize(lastError && lastError.message));
  return "দুঃখিত, এখন উত্তর দিতে পারছি না। একটু পরে আবার লেখো। Sorry, I cannot answer right now. Please try again shortly.";
}

module.exports = { askGemini, cleanReply, sanitize };
