const {
  freeProviderSpecs,
  freeProviderClients,
  loadDotEnv,
  configuredPriority,
  nextFallback,
} = require("../app/free-providers");
const { defaults, takeProviderEnvironment } = require("../app/providers");

async function main() {
  loadDotEnv(process.env);
  const env = takeProviderEnvironment(process.env);
  const order = configuredPriority({}, env);

  console.log("RVNX Free-First Provider Priority Chain:");
  order.forEach((id, i) => console.log(`  ${i + 1}. ${id} (${defaults[id]})`));
  console.log("");

  const probeImg =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAgCAIAAAAt/+nTAAAAO0lEQVR42u3PMQ0AAAgDMKRMCv5VIAUNHHxNaqA1yav0vCoBAQEBAQEBAQEBAQEBAQEBAQEBAQEBgasFzfqAiJsnL68AAAAASUVORK5CYII=";

  let winner = null;
  for (const id of Object.keys(freeProviderSpecs)) {
    const spec = freeProviderSpecs[id];
    const key = env[spec.env];
    if (!key) {
      console.log(`[SKIP] ${spec.label}: ${spec.env} not set`);
      continue;
    }
    const Client = freeProviderClients[id];
    let reply = "";
    let failed = "";
    const client = new Client(key, {
      model: defaults[id],
      preferences: "",
      arm() {},
      cancel() {},
      status() {},
      frame: async () => probeImg,
      act: async () => "ok",
      error: (e) => {
        failed = e?.message || String(e);
      },
      done: (r) => {
        reply = r;
      },
    });
    try {
      await client.ask(
        "This picture has two colors side by side. Name the color on the left, then the color on the right. Answer with two words.",
      );
      if (reply) {
        console.log(
          `[PASS] ${spec.label} (${defaults[id]}) -> ${JSON.stringify(reply.trim())}`,
        );
        if (!winner) winner = id;
      } else {
        console.log(
          `[WARN] ${spec.label} (${defaults[id]}) -> ${failed || "no reply"} (next fallback: ${nextFallback(id, {}, env) || "none"})`,
        );
      }
    } catch (error) {
      console.log(
        `[FAIL] ${spec.label} (${defaults[id]}) -> ${error.message} (next fallback: ${nextFallback(id, {}, env) || "none"})`,
      );
    }
  }

  console.log("");
  console.log(
    winner
      ? `Active free-first winner: ${winner} (${defaults[winner]})`
      : "No free provider answered on this run; paid fallback will be used.",
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
