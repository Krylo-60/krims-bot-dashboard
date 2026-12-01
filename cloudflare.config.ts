import { bindings, type CloudflareConfig } from "cf/config";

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
    env: {
      ASSETS: bindings.assets(),
    },
  },
} satisfies CloudflareConfig;
