// ZEXIBO Telegram personal agent
// Vercel serverless webhook. Secrets come only from environment variables.
// Required env: TELEGRAM_BOT_TOKEN, GEMINI_API_KEY, WEBHOOK_SECRET, OWNER_ID

const MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-3.8-flash"];

const WELCOME =
  "আসসালামু আলাইকুম মুমিত! আমি ZEXIBO, তোমার ব্যক্তিগত সহকারী।\n" +
  "বাংলায় বা English এ লিখলেই আমি উত্তর দেবো। কী কাজে সাহায্য করবো, বলো।";

const HELP =
  "আমি ZEXIBO, তোমার ব্যক্তিগত সহকারী।\n\n" +
  "/start - শুরু করো\n" +
  "/help - সাহায্য দেখো\n\n" +
  "এর বাইরে যেকোনো প্রশ্ন বাংলায় বা English এ লিখলেই উত্তর দেবো।";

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
    "তুমি ZEXIBO, মুমিতের ব্যক্তিগত সহকারী। ব্যবহারকারী যে ভাষায় লিখবে, সেই ভাষাতেই উত্তর দাও। " +
    "Banglish লিখলে বাংলা হরফে উত্তর দাও। উত্তর ছোট, পরিষ্কার আর কাজের রাখো। " +
    "না জানলে সত্যি করে বলো জানো না, বানিয়ে বলো না।\n\nব্যবহারকারী: " +
    userText;

  let lastError = null;
  for (const model of MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-goog-api-key": key,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );
      if (!res.ok) {
        lastError = new Error("gemini status " + res.status);
        if (res.status === 400 || res.status === 401 || res.status === 403) {
          return "দুঃখিত মুমিত, Gemini key টা ঠিকমতো কাজ করছে না। Vercel এ key টা আবার দেখে নিতে হবে।";
        }
        continue;
      }
      const data = await res.json();
      const text =
        data &&
        data.candidates &&
        data.candidates[0] &&
        data.candidates[0].content &&
        data.candidates[0].content.parts
          ? data.candidates[0].content.parts.map((p) => p.text || "").join("").trim()
          : "";
      if (text) return text;
      lastError = new Error("empty reply");
    } catch (err) {
      lastError = err;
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
