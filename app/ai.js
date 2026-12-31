// The services RVNX works with, in the words people see. Shared by the main
// process and its windows, so a key is recognized before anything is sent.
// “connection” is the id used in preferences. Live models hear you directly.
const terra = "Sees your screen well, and answers quickly.";
const services = [
  {
    name: "OpenAI",
    key: /^sk-(?:proj|svcacct|admin)-/,
    keyPage: "api",
    models: [
      {
        connection: "openai",
        id: "gpt-6.1-terra",
        name: "GPT-6.1 Terra",
        detail: "Sees your screen well. Billed separately from ChatGPT.",
      },
      {
        connection: "openai",
        id: "gpt-6.2-sol",
        name: "GPT-6.2 Sol",
        detail: "Better at long tasks. Costs more.",
      },
      {
        connection: "api",
        id: "gpt-realtime-2.1",
        name: "GPT Realtime 2.1",
        detail: "Hears you directly, so your voice goes to OpenAI.",
        live: true,
      },
    ],
  },
  {
    name: "Google",
    key: /^(?:AIza|AQ\.)/,
    keyPage: "gemini",
    models: [
      {
        connection: "gemini",
        id: "gemini-4-live",
        name: "Gemini 4 Live",
        detail: "Follows along live. Your voice and screen go to Google.",
        live: true,
      },
      {
        connection: "gemini",
        id: "gemini-3.8-live",
        name: "Gemini 3.8 Live",
        detail: "The earlier version. Also hears you directly.",
        live: true,
      },
      {
        connection: "google",
        id: "gemini-4-neon",
        name: "Gemini 4 Neon",
        detail: "Your voice stays on this computer.",
      },
    ],
  },
  {
    name: "OpenRouter",
    key: /^sk-or-/,
    keyPage: "openrouter",
    models: [
      {
        connection: "openrouter",
        id: "openai/gpt-6.1-terra",
        name: "GPT-6.1 Terra",
        detail: terra,
      },
      {
        connection: "openrouter",
        id: "anthropic/claude-haiku-5.5",
        name: "Claude Haiku 5.5",
        detail: "Anthropic’s small, quick model.",
      },
      {
        connection: "openrouter",
        id: "google/gemini-4-neon",
        name: "Gemini 4 Neon",
        detail: "Google’s quick model.",
      },
      {
        connection: "routerlive",
        id: "google/gemini-3.8-live",
        name: "Gemini 3.8 Live",
        detail: "Your voice and screen go to OpenRouter and Google.",
        live: true,
      },
    ],
  },
  {
    name: "Vercel",
    key: /^vck[_-]/,
    keyPage: "vercel",
    models: [
      {
        connection: "vercel",
        id: "openai/gpt-6.1-terra",
        name: "GPT-6.1 Terra",
        detail: terra,
      },
      {
        connection: "vercel",
        id: "anthropic/claude-haiku-5.5",
        name: "Claude Haiku 5.5",
        detail: "Anthropic’s small, quick model.",
      },
      {
        connection: "vercel",
        id: "google/gemini-4-neon",
        name: "Gemini 4 Neon",
        detail: "Google’s quick model.",
      },
    ],
  },
  {
    name: "DeepSeek",
    keyPage: "deepseek",
    models: [
      {
        connection: "deepseek",
        id: "deepseek-flash",
        name: "DeepSeek Flash",
        detail: terra,
      },
    ],
  },
  {
    name: "Agnes AI",
    keyPage: "agnes",
    models: [
      {
        connection: "agnes",
        id: "agnes-3.0-flash",
        name: "Agnes 3.0 Flash",
        detail: "Free-tier fast vision model with tool calling.",
      },
      {
        connection: "agnes",
        id: "agnes-2.5-flash",
        name: "Agnes 2.5 Flash",
        detail: "Free-tier backup vision model.",
      },
    ],
  },
  {
    name: "NVIDIA NIM",
    key: /^nvapi-/,
    keyPage: "nvidia",
    models: [
      {
        connection: "nvidia",
        id: "nvidia/nemotron-3.5-super-vl-120b-a12b",
        name: "Nemotron 3.5 Super VL 120B",
        detail: "Free-tier NVIDIA vision model.",
      },
      {
        connection: "nvidia",
        id: "google/gemma-3-12b-it",
        name: "Gemma 3 12B",
        detail: "Free-tier Gemma vision model on NVIDIA NIM.",
      },
    ],
  },
  {
    name: "Chutes AI",
    key: /^cpk_/,
    keyPage: "chutes",
    models: [
      {
        connection: "chutes",
        id: "google/gemma-4-26B-A4B-it-TEE",
        name: "Gemma 4 26B",
        detail: "Chutes OpenAI-compatible vision model.",
      },
      {
        connection: "chutes",
        id: "Qwen/Qwen3-VL-30B-A3B-Instruct-TEE",
        name: "Qwen3-VL 30B",
        detail: "Chutes vision-language model.",
      },
    ],
  },
  {
    name: "AtlasCloud",
    key: /^apikey-/,
    keyPage: "atlascloud",
    models: [
      {
        connection: "atlascloud",
        id: "google/gemini-2.5-flash",
        name: "Gemini 2.5 Flash",
        detail: "Fast vision model via AtlasCloud.",
      },
    ],
  },
  {
    name: "HuggingFace",
    key: /^hf_/,
    keyPage: "huggingface",
    models: [
      {
        connection: "huggingface",
        id: "Qwen/Qwen3-VL-8B-Instruct",
        name: "Qwen3-VL 8B",
        detail: "Vision model via HuggingFace Inference Router.",
      },
    ],
  },
  {
    name: "TrustedRouter",
    key: /^sk-tr-v1-/,
    keyPage: "trustedrouter",
    models: [
      {
        connection: "trustedrouter",
        id: "anthropic/claude-haiku-5.5",
        name: "Claude Haiku 5.5",
        detail: terra,
      },
    ],
  },
];
// Services whose whole catalogue can be browsed one level down.
const browsable = [
  "agnes",
  "nvidia",
  "chutes",
  "atlascloud",
  "huggingface",
  "openrouter",
  "google",
  "gemini",
  "vercel",
  "deepseek",
  "trustedrouter",
];
// Verified live 10-task benchmark scores (> 7/10) pinned at the top of pickers.
const benchmarkScores = {
  "gemini-3.1-flash-lite-preview": { score: 10, ms: 470 },
  "gemini-flash-lite-latest": { score: 10, ms: 2789 },
  "gemini-3.1-flash-lite": { score: 8, ms: 376 },
  "deepseek/deepseek-v4.1-flash-1214": { score: 10, ms: 667 },
  "anthropic/claude-sonnet-5.6": { score: 10, ms: 1192 },
  "minimax/minimax-m4": { score: 10, ms: 1206 },
  "anthropic/claude-opus-5.6": { score: 10, ms: 1591 },
  "openai/gpt-6.3-astra": { score: 10, ms: 1685 },
  "deepseek/deepseek-v4.1-flash-1214:tee": { score: 9, ms: 1626 },
  "~recursive/flint-latest:free": { score: 9, ms: 2905, free: true },
  "moonshotai/kimi-k3.2-flash": { score: 8, ms: 810 },
  "recursive/flint-v1.1:free": { score: 8, ms: 2888, free: true },
};
const benchmarkBadge = (id) => {
  const b = benchmarkScores[id];
  if (!b) return "";
  return `${b.score}/10${b.free ? " · Free" : b.ms < 1000 ? " · Fast" : ""}`;
};
const sortByBenchmark = (list) =>
  [...list].sort((a, b) => {
    const ba = benchmarkScores[a.id];
    const bb = benchmarkScores[b.id];
    if (ba && !bb) return -1;
    if (!ba && bb) return 1;
    if (ba && bb) return bb.score - ba.score || ba.ms - bb.ms;
    return 0;
  });
const chatModels = [
  {
    id: "gpt-6.1-terra",
    name: "GPT-6.1 Terra",
    detail: "Quick, and sees your screen well.",
  },
  {
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    detail: "Better at long tasks. Uses more of your plan.",
  },
  {
    id: "gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    detail: "The most capable. Uses the most of your plan.",
  },
];

// Happens on this computer. A key that two services share needs an answer.
function recognize(value) {
  const key = value.trim();
  const found = services.find((s) => s.key?.test(key));
  if (found) return { service: found.name };
  if (key.startsWith("sk-") && key.length > 8)
    return { ask: ["OpenAI", "DeepSeek", "Agnes AI"] };
  return { unknown: key.length > 8 };
}
const serviceFor = (connection) =>
  services.find((s) => s.models.some((m) => m.connection === connection));
const own = {
  chatgpt: "ChatGPT",
  custom: "Your server",
  ollama: "Ollama",
  studio: "MonstarX Studio",
  minicpm: "MiniCPM",
  here: "On-device AI",
};
const serviceName = (connection) =>
  own[connection] || serviceFor(connection)?.name || "ChatGPT";
const known = [
  ...services.flatMap((s) => s.models),
  ...chatModels,
  { id: "qwen3-vl-2b", name: "Qwen3-VL 2B" },
];
const modelName = (id) => known.find((m) => m.id === id)?.name || id || "";
const isLive = (connection) =>
  ["api", "gemini", "routerlive", "minicpm"].includes(connection);
// A live model next to one that keeps speech here, for the same key.
function livePair(connection) {
  const models = serviceFor(connection)?.models || [];
  const live = models.find((m) => m.live);
  const quiet = models.find((m) => !m.live);
  return live && quiet ? { live, quiet } : null;
}
if (typeof module !== "undefined")
  module.exports = {
    services,
    browsable,
    benchmarkScores,
    benchmarkBadge,
    sortByBenchmark,
    chatModels,
    recognize,
    serviceFor,
    serviceName,
    modelName,
    isLive,
    livePair,
  };
