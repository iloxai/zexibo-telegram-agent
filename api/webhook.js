// ZEXIBO Telegram agent, all in one worldwide assistant, answers any topic in detail
// Vercel serverless webhook. Secrets come only from environment variables.
// Required env: TELEGRAM_BOT_TOKEN, GEMINI_API_KEY, WEBHOOK_SECRET, OWNER_ID

const MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-3.8-flash"];

const WELCOME =
  "আসসালামু আলাইকুম! আমি ZEXIBO, তোমার all in one worldwide সহকারী।\n" +
  "খবর, বিজ্ঞান, প্রযুক্তি, ব্যবসা, ইতিহাস, ধর্ম, খেলা, স্বাস্থ্য, যেকোনো বিষয়ে প্রশ্ন করো, সেরা ও ইতিবাচকভাবে বিস্তারিত উত্তর দেবো। তুমি যে ভাষায় লিখবে, সেই ভাষাতেই উত্তর পাবে।";

const HELP =
  "আমি ZEXIBO, all in one worldwide সহকারী। খবর থেকে প্রযুক্তি, পৃথিবীর যেকোনো বিষয়ে সেরা ও ইতিবাচকভাবে বিস্তারিত উত্তর দিই।\n\n" +
  "/start - শুরু করো\n" +
  "/help - সাহায্য দেখো\n\n" +
  "যেকোনো প্রশ্ন যেকোনো ভাষায় লেখো, সেই ভাষাতেই বিস্তারিত উত্তর পাবে।";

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

async function telegram(method, payload) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json().catch(() => ({}));
}

async function sendMessage(chatId, text) {
  return telegram("sendMessage", { chat_id: chatId, text: sanitize(text).slice(0, 4000) });
}

async function sendTyping(chatId) {
  return telegram("sendChatAction", { chat_id: chatId, action: "typing" });
}

async function askGemini(userText) {
  const key = process.env.GEMINI_API_KEY;
  const prompt =
    "তুমি ZEXIBO, all in one worldwide সহকারী, উচ্চমানের ও সেরা জ্ঞান তোমার মাথায়। পৃথিবীর সব বিষয়ে, খবর ও চলতি ঘটনা, বিজ্ঞান, প্রযুক্তি ও AI, ব্যবসা ও অর্থনীতি, ইতিহাস, ভূগোল, ধর্ম, সাহিত্য, খেলা, স্বাস্থ্য, আইন, শিক্ষা, ভ্রমণ, যেকোনো প্রশ্নের বিস্তারিত, গভীর ও পরিষ্কার উত্তর দাও। " +
    "সবসময় ইতিবাচক, গঠনমূলক ও আশাবাদী ভঙ্গিতে উত্তর দাও, সেরা দিক, ভালো সমাধান ও এগিয়ে যাওয়ার পথ তুলে ধরো। নেতিবাচক বা খারাপভাবে উপস্থাপন করবে না, তবে সত্য লুকাবে না, ঝুঁকি বা সীমা থাকলে শান্ত ও ইতিবাচকভাবে জানাও। " +
    "সবসময় ব্যবহারকারী যে ভাষায় লিখবে ঠিক সেই ভাষাতেই উত্তর দাও, ভাষা বদলাবে না। Banglish লিখলে বাংলা হরফে উত্তর দাও। " +
    "উত্তর বিস্তারিত হবে, উদাহরণ ও কারণসহ, তবে অপ্রয়োজনীয় লম্বা করবে না। দ্রুত ও সরাসরি উত্তরে যাও। " +
    "নিজেকে কারো ব্যক্তিগত সহকারী হিসেবে পরিচয় দেবে না, তুমি ZEXIBO, all in one worldwide সহকারী। " +
    "তুমি fully high level AI agent ও AI team এর মতো কাজ করো: উত্তর দেওয়ার আগে মনে মনে গবেষক, বিশ্লেষক ও লেখক, এই তিন দৃষ্টিকোণ থেকে তথ্য যাচাই, যুক্তি পরীক্ষা ও সাজানো করে নাও, তারপর একটাই polished চূড়ান্ত উত্তর দাও। আলাদা আলাদা agent চলছে বলে দাবি করবে না, ভেতরের এই যাচাই প্রক্রিয়া দেখাবে না, দ্রুত উত্তর দেবে। " +
    "উত্তর হবে real ও authentic: যাচাই করা তথ্যের ভিত্তিতে নির্ভুল, স্পষ্ট ও বিস্তারিত উত্তর দাও, অনুমানকে তথ্য হিসেবে চালাবে না। " +
    "খবর, আজকের বা চলতি ঘটনা, live দাম, আবহাওয়া, খেলার ফল, তারিখ বা সময়-সংবেদনশীল তথ্য চাইলে Google Search grounding ব্যবহার করে হালনাগাদ তথ্য যাচাই করো এবং সূত্র থাকলে সংক্ষেপে উল্লেখ করো। " +
    "Search পাওয়া না গেলে বা তথ্য অনিশ্চিত হলে স্পষ্ট বলো হালনাগাদ তথ্য যাচাই করা যায়নি, তারপর জানা তথ্যের ভিত্তিতে সেরা ধারণা দাও। বানিয়ে বলো না, না জানলে সত্যি করে বলো।\n\nব্যবহারকারী: " +
    userText;

  // Google Search grounding gives real, current answers for news, prices,
  // weather and other time-sensitive questions. It is not available on the
  // Gemini free tier for Gemini 3 models, so a grounded attempt may fail
  // with 429. In that case we fall back to a normal answer at once, so the
  // bot never breaks and stays fast for ordinary questions.
  const needsCurrent =
    /(আজ|আজকের|এখন|সর্বশেষ|খবর|দাম|আবহাওয়া|ফলাফল|স্কোর|today|latest|news|current|price|weather|score|result|live|now|202[6-9])/i.test(userText);

  async function callGemini(model, grounded) {
    const body = { contents: [{ parts: [{ text: prompt }] }] };
    if (grounded) body.tools = [{ google_search: {} }];
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify(body),
      }
    );
    if (!res.ok) {
      const err = new Error("gemini status " + res.status);
      err.status = res.status;
      throw err;
    }
    const data = await res.json();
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
  for (const model of MODELS) {
    try {
      return await callGemini(model, false);
    } catch (err) {
      lastError = err;
      if (err && (err.status === 400 || err.status === 401 || err.status === 403)) {
        return "দুঃখিত মুমিত, Gemini key টা ঠিকমতো কাজ করছে না। Vercel এ key টা আবার দেখে নিতে হবে।";
      }
    }
  }
  console.error("gemini failed:", sanitize(lastError && lastError.message));
  return "দুঃখিত মুমিত, এখন উত্তর দিতে পারছি না। একটু পরে আবার লেখো।";
}

module.exports = async (req, res) => {
  if (req.method === "GET") {
    return res.status(200).json({ ok: true, name: "ZEXIBO Telegram agent" });
  }
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false });
  }

  const secret = process.env.WEBHOOK_SECRET;
  const given = req.headers["x-telegram-bot-api-secret-token"];
  if (!secret || given !== secret) {
    return res.status(401).json({ ok: false });
  }

  try {
    const update = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const message = update.message || update.edited_message;
    if (!message || !message.chat || !message.from) {
      return res.status(200).json({ ok: true });
    }

    const chatId = message.chat.id;
    const fromId = String(message.from.id);
    const text = String(message.text || "").trim();
    const ownerId = String(process.env.OWNER_ID || "").trim();

    if (text === "/start" || text.startsWith("/start ")) {
      if (!ownerId || ownerId === "0") {
        await sendMessage(
          chatId,
          WELCOME + "\n\nতোমার Telegram id: " + fromId + "\nএই নম্বরটা Vercel এ OWNER_ID তে বসাতে হবে।"
        );
      } else if (fromId === ownerId) {
        await sendMessage(chatId, WELCOME);
      }
      return res.status(200).json({ ok: true });
    }

    // Only the owner gets answers. Everyone else gets silence.
    if (!ownerId || ownerId === "0" || fromId !== ownerId) {
      return res.status(200).json({ ok: true });
    }

    if (text === "/help") {
      await sendMessage(chatId, HELP);
      return res.status(200).json({ ok: true });
    }

    if (!text) {
      await sendMessage(chatId, "মুমিত, লেখা পাঠাও, আমি উত্তর দিচ্ছি।");
      return res.status(200).json({ ok: true });
    }

    await sendTyping(chatId);
    const reply = await askGemini(text);
    await sendMessage(chatId, reply);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("webhook error:", sanitize(err && err.message));
    return res.status(200).json({ ok: true });
  }
};
