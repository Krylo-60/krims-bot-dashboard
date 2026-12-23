import { resolve } from 'path';
import { defineConfig } from 'vite';
import { cloudflare } from '@cloudflare/vite-plugin';

const isVercel = process.env.VERCEL === '1';

const htmlInputs = {
  main: resolve(__dirname, 'index.html'),
  terms: resolve(__dirname, 'terms.html'),
  privacy: resolve(__dirname, 'privacy.html'),
  skybase: resolve(__dirname, 'skybase.html'),
  skybasePrivacy: resolve(__dirname, 'skybase-privacy.html'),
  skybaseTerms: resolve(__dirname, 'skybase-terms.html'),
  linkedRoles: resolve(__dirname, 'linked-roles.html'),
  wiki: resolve(__dirname, 'wiki.html'),
  custombot: resolve(__dirname, 'custombot.html'),
  devcustombot: resolve(__dirname, 'devcustombot.html'),
  rewards: resolve(__dirname, 'rewards.html'),
  store: resolve(__dirname, 'store.html'),
  gift: resolve(__dirname, 'gift.html'),
  pricing: resolve(__dirname, 'pricing.html'),
  pro: resolve(__dirname, 'pro.html'),
  premium: resolve(__dirname, 'premium.html'),
  updates: resolve(__dirname, 'updates.html'),
  joindiscord: resolve(__dirname, 'joindiscord.html'),
  vlog: resolve(__dirname, 'vlog.html'),
  portfolio: resolve(__dirname, 'portfolio.html'),
  krylo: resolve(__dirname, 'krylo.html'),
  status: resolve(__dirname, 'status.html'),
  apiPortal: resolve(__dirname, 'api-portal.html'),
  kpbVault: resolve(__dirname, 'kpb-vault.html'),
  maintenance: resolve(__dirname, 'maintenance.html'),
  serverBuilder: resolve(__dirname, 'server-builder.html'),
  drop: resolve(__dirname, 'drop.html'),
  chat: resolve(__dirname, 'chat.html'),
  videos: resolve(__dirname, 'videos.html'),
  automations: resolve(__dirname, 'automations.html'),
  transcripts: resolve(__dirname, 'transcripts.html'),
};

export default defineConfig({
  plugins: isVercel ? [] : [cloudflare()],
  ...(isVercel
    ? { build: { rollupOptions: { input: htmlInputs } } }
    : { environments: { client: { build: { rollupOptions: { input: htmlInputs } } } } }),
});
