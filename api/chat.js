// ZEXIBO website chat endpoint. Same brain as the Telegram bot.
// POST { message: string, history?: [{role:"user"|"assistant", text:string}] }
// Gemini key comes only from environment variables, never sent to browser.
const { askGemini, cleanReply, sanitize } = require("./_brain");

const MAX_MESSAGE = 2000;
const MAX_HISTORY_ITEMS = 6;
const RATE_LIMIT = 20; // messages per minute per IP, best effort per instance
const hits = new Map();

function clientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  if (fwd) return String(fwd).split(",")[0].trim();
  return (req.socket && req.socket.remoteAddress) || "unknown";
}

function rateLimited(ip) {
  const now = Date.now();
  const windowStart = now - 60000;
  const list = (hits.get(ip) || []).filter((t) => t > windowStart);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > RATE_LIMIT;
}

module.exports = async (req, res) => {
  res.setHeader("cache-control", "no-store");
  res.setHeader("x-content-type-options", "nosniff");

  if (req.method === "GET" && !(req.query && req.query.q)) {
    return res.status(200).json({ ok: true, name: "ZEXIBO website chat" });
  }
  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).json({ ok: false, error: "method_not_allowed" });
  }

  // Same origin only: browsers send Origin on POST. No CORS headers are
  // granted, so other websites cannot use this endpoint from a browser.
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return res.status(403).json({ ok: false, error: "forbidden_origin" });
      }
    } catch (_) {
      return res.status(403).json({ ok: false, error: "forbidden_origin" });
    }
  }

  if (rateLimited(clientIp(req))) {
    return res.status(429).json({
      ok: false,
      error: "rate_limited",
      reply: "একটু ধীরে লেখো, এক মিনিট পরে আবার চেষ্টা করো। Please wait a minute and try again.",
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const message = String(body.message || (req.query && req.query.q) || "").trim().slice(0, MAX_MESSAGE);
    if (!message) {
      return res.status(400).json({ ok: false, error: "empty_message" });
    }

    let promptText = message;
    if (Array.isArray(body.history) && body.history.length) {
      const lines = body.history
        .slice(-MAX_HISTORY_ITEMS)
        .filter((item) => item && (item.role === "user" || item.role === "assistant"))
        .map((item) => (item.role === "user" ? "User: " : "ZEXIBO: ") + String(item.text || "").trim().slice(0, 600))
        .filter((line) => line.length > 7);
      if (lines.length) {
        promptText =
          "Previous conversation for context only:\n" + lines.join("\n") +
          "\n\nLatest user message, answer this in its own language: " + message;
      }
    }

    const reply = sanitize(cleanReply(await askGemini(promptText, { fast: true }))).slice(0, 8000);
    return res.status(200).json({ ok: true, reply });
  } catch (err) {
    console.error("chat error:", sanitize(err && err.message));
    return res.status(500).json({
      ok: false,
      error: "server_error",
      reply: "দুঃখিত, এখন উত্তর দিতে পারছি না। একটু পরে আবার লেখো। Sorry, I cannot answer right now. Please try again shortly.",
    });
  }
};
