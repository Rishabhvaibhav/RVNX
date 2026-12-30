const test = require("node:test");
const assert = require("node:assert/strict");
const {
  freeProviderSpecs,
  freeProviderClients,
  parseEnvValue,
  parseDotEnv,
  fetchFreeModels,
  configuredPriority,
  nextFallback,
  shouldFallback,
} = require("../app/free-providers");
const { recognize } = require("../app/ai");
const {
  availableKey,
  defaults,
  readKey,
  saveConfig,
  takeProviderEnvironment,
} = require("../app/providers");

test("parseEnvValue and parseDotEnv handle plain keys and FCC JSON-array keys", () => {
  assert.equal(parseEnvValue('"sk-plain"'), "sk-plain");
  assert.equal(parseEnvValue('"[\"sk-fcc-123\"]"'), "sk-fcc-123");
  assert.equal(parseEnvValue("nvapi-abc123"), "nvapi-abc123");

  const parsed = parseDotEnv(`
    # comment
    AGNES_API_KEY="[\\"sk-agnes-test\\"]"
    NVIDIA_NIM_API_KEY=nvapi-test
    OPENROUTER_API_KEY="sk-or-v1-test"
  `);
  assert.equal(parsed.AGNES_API_KEY, "sk-agnes-test");
  assert.equal(parsed.NVIDIA_NIM_API_KEY, "nvapi-test");
  assert.equal(parsed.OPENROUTER_API_KEY, "sk-or-v1-test");
});

test("free-tier providers take top priority over paid providers", () => {
  const paidOnly = {
    GEMINI_API_KEY: "gemini-key",
    OPENAI_API_KEY: "openai-key",
    OPENROUTER_API_KEY: "sk-or-key",
  };
  assert.equal(availableKey({}, paidOnly), "gemini");

  const all = {
    ...paidOnly,
    HUGGINGFACE_API_KEY: "hf_key",
    ATLASCLOUD_API_KEY: "apikey-key",
    CHUTES_API_KEY: "cpk_key",
    NVIDIA_NIM_API_KEY: "nvapi-key",
    AGNES_API_KEY: "sk-agnes-key",
  };
  assert.equal(availableKey({}, all), "agnes");
  assert.deepEqual(configuredPriority({}, all), [
    "agnes",
    "nvidia",
    "chutes",
    "atlascloud",
    "huggingface",
    "openrouter",
    "gemini",
    "google",
    "api",
    "openai",
  ]);
  assert.equal(nextFallback("agnes", {}, all), "nvidia");
  assert.equal(nextFallback("huggingface", {}, all), "openrouter");
  assert.equal(nextFallback("openrouter", {}, all), "gemini");
});

test("takeProviderEnvironment isolates all free provider keys", () => {
  const env = {
    AGNES_API_KEY: "sk-agnes",
    NVIDIA_NIM_API_KEY: "nvapi-test",
    CHUTES_API_KEY: "cpk_test",
    ATLASCLOUD_API_KEY: "apikey-test",
    HUGGINGFACE_API_KEY: "hf_test",
    PATH: "ok",
  };
  const extracted = takeProviderEnvironment(env);
  for (const spec of Object.values(freeProviderSpecs)) {
    assert.ok(extracted[spec.env]);
    assert.equal(env[spec.env], undefined);
  }
  assert.equal(env.PATH, "ok");
});

test("recognize identifies distinctive free provider key prefixes", () => {
  assert.equal(recognize("nvapi-123456789").service, "NVIDIA NIM");
  assert.equal(recognize("cpk_123456789").service, "Chutes AI");
  assert.equal(recognize("apikey-123456789").service, "AtlasCloud");
  assert.equal(recognize("hf_123456789").service, "HuggingFace");
});

test("free providers store secrets in separate slots", () => {
  const storage = {
    isEncryptionAvailable: () => true,
    encryptString: (s) => Buffer.from(s),
    decryptString: (b) => b.toString(),
  };
  let config = {};
  for (const spec of Object.values(freeProviderSpecs)) {
    config = saveConfig(
      config,
      {
        provider: spec.id,
        model: defaults[spec.id],
        key: `synthetic-${spec.id}`,
        preferences: "",
      },
      storage,
      {},
    );
  }
  for (const spec of Object.values(freeProviderSpecs)) {
    assert.equal(readKey(spec.id, config, storage, {}), `synthetic-${spec.id}`);
  }
});

test("fetchFreeModels filters out non-vision utility models", async () => {
  const list = await fetchFreeModels("nvidia", "nvapi-test", async (url) => {
    assert.equal(url, "https://integrate.api.nvidia.com/v1/models");
    return Response.json({
      data: [
        { id: "nvidia/nemotron-3.5-super-vl-120b-a12b" },
        { id: "nvidia/embed-qa-4" },
        { id: "bigcode/starcoder2-15b" },
        { id: "nvidia/nvclip" },
        { id: "google/gemma-3-12b-it" },
      ],
    });
  });
  assert.deepEqual(list, [
    { id: "google/gemma-3-12b-it" },
    { id: "nvidia/nemotron-3.5-super-vl-120b-a12b" },
  ]);
});

test("shouldFallback recognizes quota, rate-limit, auth, and outage errors", () => {
  assert.equal(shouldFallback(new Error("HTTP 402 insufficient balance")), true);
  assert.equal(shouldFallback(new Error("HTTP 429 rate limit")), true);
  assert.equal(shouldFallback(new Error("Agnes AI timed out.")), true);
  assert.equal(shouldFallback(new Error("Provider returned 503")), true);
  assert.equal(shouldFallback(new Error("Cancelled")), false);
});

for (const [id, spec] of Object.entries(freeProviderSpecs)) {
  test(`${spec.label} streams desktop tool requests to its OpenAI-compatible endpoint`, async () => {
    const Client = freeProviderClients[id];
    const replies = [];
    const client = new Client(
      `synthetic-${id}`,
      {
        model: defaults[id],
        preferences: "",
        arm() {},
        cancel() {},
        status() {},
        frame: async () => "data:image/jpeg;base64,AA==",
        act: assert.fail,
        error: assert.fail,
        done: (reply) => replies.push(reply),
      },
      async (url, options) => {
        assert.equal(url, spec.base + "/chat/completions");
        assert.equal(options.headers.Authorization, `Bearer synthetic-${id}`);
        const body = JSON.parse(options.body);
        assert.equal(body.model, defaults[id]);
        assert.equal(body.stream, true);
        assert.equal(body.tools[0].function.name, "desktop");
        return new Response(
          'data: {"choices":[{"index":0,"delta":{"content":"Done"},"finish_reason":"stop"}]}\n\n',
          { headers: { "Content-Type": "text/event-stream" } },
        );
      },
    );
    await client.ask("Describe screen");
    assert.deepEqual(replies, ["Done"]);
  });
}
