require("dotenv").config();
const express = require("express");
const cors    = require("cors");

const app     = express();
const PORT    = process.env.PORT || 3000;
const API_KEY = process.env.ANTHROPIC_API_KEY;

if (!API_KEY) {
  console.error("ANTHROPIC_API_KEY is not set.");
}

// ── CORS: allow ALL origins, ALL methods, ALL headers ────────────────────────
// This is the most permissive setting — fine for this use case since
// the real secret (API key) never leaves the server.
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

// Handle preflight OPTIONS requests explicitly
app.options("*", cors());

// ── Body parser ───────────────────────────────────────────────────────────────
app.use(express.json({ limit: "30mb" }));

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/", (_req, res) => {
  res.json({ status: "ok", service: "UPSC Mitra Proxy" });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "UPSC Mitra Proxy" });
});

// ── Proxy ─────────────────────────────────────────────────────────────────────
app.post("/api/evaluate", async (req, res) => {
  if (!API_KEY) {
    return res.status(500).json({ error: "Server is missing ANTHROPIC_API_KEY." });
  }

  try {
    const payload = req.body;

    const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type":      "application/json",
        "x-api-key":         API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(payload),
    });

    const data = await anthropicRes.json();

    if (!anthropicRes.ok) {
      console.error("Anthropic error:", data);
      return res.status(anthropicRes.status).json({ error: data });
    }

    res.json(data);
  } catch (err) {
    console.error("Proxy error:", err);
    res.status(500).json({ error: err.message });
  }
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log("UPSC Mitra proxy running on port " + PORT);
});
