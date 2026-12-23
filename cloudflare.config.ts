import { bindings, triggers, type CloudflareConfig } from "cf/config";

export default {
  worker: {
    name: "krims-bot-dashboard",
    entrypoint: "./src/worker.ts",
    compatibilityDate: "2026-11-27",
    observability: {
      enabled: true,
    },
    assets: {
      runWorkerFirst: true,
      notFoundHandling: "single-page-application",
    },
    triggers: [
      triggers.fetch({
        pattern: "status.krims-code.net/*",
        zone: "krims-code.net",
      }),
      triggers.fetch({
        pattern: "api.krims-code.net/*",
        zone: "krims-code.net",
      }),
      triggers.fetch({
        pattern: "builder.krims-code.net/*",
        zone: "krims-code.net",
      }),
    ],
    env: {
      ASSETS: bindings.assets(),
      DROP_KV: bindings.kv({ id: "66fd1aa9b8f14e61bf4c05ff534a291b" }),
    },
  },
} satisfies CloudflareConfig;
