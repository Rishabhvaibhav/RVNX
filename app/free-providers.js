const fs = require("node:fs");
const path = require("node:path");
const { WhisperGateway } = require("./vercel");
const { validModel, availableKey, slots } = require("./providers");

// Free-tier OpenAI-compatible providers integrated from Free Claude Code (FCC).
// Listed in top-priority order; paid providers remain available as fallback.
const freeProviderSpecs = {
  agnes: {
    id: "agnes",
    label: "Agnes AI",
    base: "https://apihub.agnes-ai.com/v1",
    env: "AGNES_API_KEY",
    defaultModel: "agnes-3.0-flash",
    keyUrl: "https://agnes-ai.com",
  },
  nvidia: {
    id: "nvidia",
    label: "NVIDIA NIM",
    base: "https://integrate.api.nvidia.com/v1",
    env: "NVIDIA_NIM_API_KEY",
    defaultModel: "nvidia/nemotron-3.5-super-vl-120b-a12b",
    keyUrl: "https://build.nvidia.com",
  },
  chutes: {
    id: "chutes",
    label: "Chutes AI",
    base: "https://llm.chutes.ai/v1",
    env: "CHUTES_API_KEY",
    defaultModel: "google/gemma-4-26B-A4B-it-TEE",
    keyUrl: "https://chutes.ai",
  },
  atlascloud: {
    id: "atlascloud",
    label: "AtlasCloud",
    base: "https://api.atlascloud.ai/v1",
    env: "ATLASCLOUD_API_KEY",
    defaultModel: "google/gemini-2.5-flash",
    keyUrl: "https://atlascloud.ai",
  },
  huggingface: {
    id: "huggingface",
    label: "HuggingFace",
    base: "https://router.huggingface.co/v1",
    env: "HUGGINGFACE_API_KEY",
    defaultModel: "Qwen/Qwen3-VL-8B-Instruct",
    keyUrl: "https://huggingface.co/settings/tokens",
  },
};

const freePriority = ["agnes", "nvidia", "chutes", "atlascloud", "huggingface"];
const fullPriority = [
  ...freePriority,
  "openrouter",
  "gemini",
  "google",
  "api",
  "openai",
  "vercel",
  "deepseek",
  "trustedrouter",
];

// Normalize a raw .env value, supporting both plain keys and FCC JSON-array
// format such as "[\"sk-...\"]".
function parseEnvValue(raw) {
  let value = String(raw ?? "").trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }
  if (value.startsWith("[")) {
    try {
      const parsed = JSON.parse(value.replace(/\\"/g, '"'));
      if (Array.isArray(parsed) && typeof parsed[0] === "string") {
        value = parsed[0].trim();
      }
    } catch {
      // Leave unparseable strings untouched.
    }
  }
  return value.trim();
}

// Parse .env file contents into a plain key-value object without mutating process.env.
function parseDotEnv(content) {
  const result = Object.create(null);
  for (const rawLine of String(content ?? "").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim().replace(/^export\s+/, "");
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;
    result[key] = parseEnvValue(line.slice(eq + 1));
  }
  return result;
}

// Load .env files (first existing value wins) into targetEnv without overwriting
// already-set environment variables.
function loadDotEnv(
  targetEnv = process.env,
  candidates = [
    path.resolve(__dirname, "..", ".env"),
    path.resolve(__dirname, "..", "..", ".env"),
  ],
) {
  const loaded = [];
  for (const file of candidates) {
    let content;
    try {
      content = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    const entries = parseDotEnv(content);
    for (const [key, value] of Object.entries(entries)) {
      if (!targetEnv[key] && value) {
        targetEnv[key] = value;
        loaded.push(key);
      }
    }
  }
  return loaded;
}

function makeFreeProviderClass(spec) {
  return class extends WhisperGateway {
    static stream = true;
    static label = spec.label;
    static endpoint = spec.base + "/chat/completions";
    static headers = { "X-Title": "RVNX" };
  };
}

const Agnes = makeFreeProviderClass(freeProviderSpecs.agnes);
const NvidiaNim = makeFreeProviderClass(freeProviderSpecs.nvidia);
const Chutes = makeFreeProviderClass(freeProviderSpecs.chutes);
const AtlasCloud = makeFreeProviderClass(freeProviderSpecs.atlascloud);
const HuggingFace = makeFreeProviderClass(freeProviderSpecs.huggingface);

const freeProviderClients = {
  agnes: Agnes,
  nvidia: NvidiaNim,
  chutes: Chutes,
  atlascloud: AtlasCloud,
  huggingface: HuggingFace,
};

const unlikelyVision =
  /embed|whisper|tts|rerank|moderation|dall-e|speech|guard|video|image-2|clip|translate|gliner|starcoder|detector|calibration/i;

async function fetchFreeModels(id, key, request = fetch) {
  const spec = freeProviderSpecs[id];
  if (!spec) throw Error("Unknown free provider.");
  const response = await request(spec.base + "/models", {
    headers: key ? { Authorization: "Bearer " + key } : {},
    signal: AbortSignal.timeout(10000),
    redirect: "error",
  });
  if (!response.ok) throw Error(`${spec.label} model list unavailable.`);
  const payload = await response.json();
  const data = Array.isArray(payload?.data) ? payload.data : [];
  const ids = [
    ...new Set(
      data
        .filter((m) => validModel(id, m?.id) && !unlikelyVision.test(m.id))
        .map((m) => m.id),
    ),
  ];
  ids.sort((a, b) => a.localeCompare(b));
  return ids.map((modelId) => ({ id: modelId }));
}

const agnesModels = (key, request) => fetchFreeModels("agnes", key, request);
const nvidiaModels = (key, request) => fetchFreeModels("nvidia", key, request);
const chutesModels = (key, request) => fetchFreeModels("chutes", key, request);
const atlasCloudModels = (key, request) =>
  fetchFreeModels("atlascloud", key, request);
const huggingFaceModels = (key, request) =>
  fetchFreeModels("huggingface", key, request);

async function googleModels(key, request = fetch) {
  if (!key) throw Error("Enter your Google API key.");
  const response = await request(
    "https://generativelanguage.googleapis.com/v1beta/openai/models",
    {
      headers: { Authorization: "Bearer " + key },
      signal: AbortSignal.timeout(10000),
      redirect: "error",
    },
  );
  if (!response.ok) throw Error("Google model list unavailable.");
  const payload = await response.json();
  const data = Array.isArray(payload?.data) ? payload.data : [];
  const ids = [
    ...new Set(
      data
        .map((m) => String(m?.id || "").replace(/^models\//, ""))
        .filter(
          (id) =>
            /^gemini/i.test(id) &&
            !/embed|tts|image|veo|imagen|aqa|audio/i.test(id),
        ),
    ),
  ];
  ids.sort((a, b) => a.localeCompare(b));
  return ids.map((id) => ({ id }));
}

// Return all configured providers ordered free-first, then paid fallback.
function configuredPriority(config = {}, env = process.env) {
  const envMap = {
    agnes: "AGNES_API_KEY",
    nvidia: "NVIDIA_NIM_API_KEY",
    chutes: "CHUTES_API_KEY",
    atlascloud: "ATLASCLOUD_API_KEY",
    huggingface: "HUGGINGFACE_API_KEY",
    openrouter: "OPENROUTER_API_KEY",
    gemini: "GEMINI_API_KEY",
    google: "GEMINI_API_KEY",
    api: "OPENAI_API_KEY",
    openai: "OPENAI_API_KEY",
    vercel: "AI_GATEWAY_API_KEY",
    deepseek: "DEEPSEEK_API_KEY",
    trustedrouter: "TRUSTEDROUTER_API_KEY",
  };
  return fullPriority.filter(
    (id) => Boolean(env[envMap[id]] || config[slots[id]]),
  );
}

// Return the next configured fallback provider after `currentId`.
function nextFallback(currentId, config = {}, env = process.env) {
  const list = configuredPriority(config, env);
  const idx = list.indexOf(currentId);
  if (idx === -1) return availableKey(config, env) || null;
  return list[idx + 1] ?? null;
}

// Return true when an error indicates we should fall back to the next provider
// (quota exhausted, rate limited, auth rejected, unavailable, or timeout).
function shouldFallback(error) {
  const message = String(error?.message ?? error ?? "");
  return /401|402|403|429|500|502|503|504|credit|quota|balance|limit|timed? ?out|isn[’']t answering|not answer|unavailable/i.test(
    message,
  );
}

module.exports = {
  freeProviderSpecs,
  freeProviderClients,
  freePriority,
  fullPriority,
  Agnes,
  NvidiaNim,
  Chutes,
  AtlasCloud,
  HuggingFace,
  agnesModels,
  nvidiaModels,
  chutesModels,
  atlasCloudModels,
  huggingFaceModels,
  googleModels,
  fetchFreeModels,
  parseEnvValue,
  parseDotEnv,
  loadDotEnv,
  configuredPriority,
  nextFallback,
  shouldFallback,
};
