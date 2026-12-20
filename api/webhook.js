// ZEXIBO Telegram agent, all in one worldwide assistant.
// Vercel serverless webhook. Secrets come only from environment variables.
// Required env: TELEGRAM_BOT_TOKEN, GEMINI_API_KEY, WEBHOOK_SECRET
const { askGemini, cleanReply, sanitize } = require("./_brain");

const WELCOME =
  "আসসালামু আলাইকুম! আমি ZEXIBO, তোমার all in one worldwide সহকারী।\n" +
  "খবর, বিজ্ঞান, প্রযুক্তি, ব্যবসা, ইতিহাস, ধর্ম, খেলা, স্বাস্থ্য, যেকোনো বিষয়ে প্রশ্ন করো। ZEXIBO, ili.bd, mumitul.com, Muizza (muizza.de) ও U3K Tech নিয়েও সাপোর্ট ও সাহায্য পাবে। সেরা ও ইতিবাচকভাবে বিস্তারিত উত্তর দেবো। তুমি যে ভাষায় লিখবে, সেই ভাষাতেই উত্তর পাবে।\n" +
  "Hello! I am ZEXIBO, your all in one worldwide assistant. Ask me anything, in any language, and I will answer in your language.";

const HELP =
  "আমি ZEXIBO, all in one worldwide সহকারী। খবর থেকে প্রযুক্তি, পৃথিবীর যেকোনো বিষয়ে সেরা ও ইতিবাচকভাবে বিস্তারিত উত্তর দিই।\n\n" +
  "/start - শুরু করো\n" +
  "/help - সাহায্য দেখো\n\n" +
  "ZEXIBO, ili.bd, mumitul.com, Muizza (muizza.de) ও U3K Tech এর সাপোর্ট প্রশ্নও করতে পারো।\n\n" +
  "যেকোনো প্রশ্ন যেকোনো ভাষায় লেখো, সেই ভাষাতেই বিস্তারিত উত্তর পাবে।\n" +
  "Ask any question in any language and get a detailed answer in the same language.";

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
  return telegram("sendMessage", { chat_id: chatId, text: sanitize(cleanReply(text)).slice(0, 4000) });
}

async function sendTyping(chatId) {
  return telegram("sendChatAction", { chat_id: chatId, action: "typing" });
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
    // Public worldwide: anyone, any language, any country can ask.
    // Basic abuse guard: ignore empty messages, cap input length.
    const text = String(message.text || "").trim().slice(0, 2000);
    if (!text) {
      return res.status(200).json({ ok: true });
    }

    if (text === "/start" || text.startsWith("/start ")) {
      await sendMessage(chatId, WELCOME);
      return res.status(200).json({ ok: true });
    }

    if (text === "/help") {
      await sendMessage(chatId, HELP);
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
