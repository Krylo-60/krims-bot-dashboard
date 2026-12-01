import { resolve } from 'path';
import { defineConfig } from 'vite';

import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  plugins: [cloudflare()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        terms: resolve(__dirname, 'terms.html'),
        privacy: resolve(__dirname, 'privacy.html'),
        linkedRoles: resolve(__dirname, 'linked-roles.html'),
        wiki: resolve(__dirname, 'wiki.html'),
        custombot: resolve(__dirname, 'custombot.html'),
        devcustombot: resolve(__dirname, 'devcustombot.html'),
        rewards: resolve(__dirname, 'rewards.html'),
        store: resolve(__dirname, 'store.html'),
        gift: resolve(__dirname, 'gift.html'),
        pricing: resolve(__dirname, 'pricing.html'),
        updates: resolve(__dirname, 'updates.html'),
        joindiscord: resolve(__dirname, 'joindiscord.html'),
        vlog: resolve(__dirname, 'vlog.html'),
        portfolio: resolve(__dirname, 'portfolio.html'),
        kpbVault: resolve(__dirname, 'kpb-vault.html'),
      },
    },
  },
});