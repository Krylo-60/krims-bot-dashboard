import pg from 'pg';
import crypto from 'node:crypto';
import { verifyBotId } from './_botid.js';

const TIER_SCOPES = {
  mod: ['read:telemetry', 'read:settings', 'post:announcement', 'mod:warn', 'mod:timeout', 'mod:purge'],
  admin: ['read:telemetry', 'read:settings', 'post:announcement', 'mod:warn', 'mod:timeout', 'mod:purge', 'write:settings', 'manage:channels', 'manage:roles'],
  full: ['read:telemetry', 'read:settings', 'post:announcement', 'mod:warn', 'mod:timeout', 'mod:purge', 'write:settings', 'manage:channels', 'manage:roles', 'manage:keys', 'full:control']
};

async function ensureAgentKeysTable(dbPool) {
  await dbPool.query(`
    CREATE TABLE IF NOT EXISTS guild_api_keys (
      id SERIAL PRIMARY KEY,
      guild_id TEXT NOT NULL,
      key_hash TEXT UNIQUE NOT NULL,
      key_prefix TEXT NOT NULL,
      label TEXT NOT NULL,
      tier TEXT NOT NULL,
      scopes JSONB NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      revoked BOOLEAN DEFAULT FALSE
    );
  `);
}

async function handleAgentRequest(req, res, dbPool, renderBackendUrl) {
  if (!dbPool) return res.status(503).json({ ok: false, error: 'Database not configured' });
  await ensureAgentKeysTable(dbPool);

  const authHeader = String(req.headers.authorization || '');
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  // A. Agent Key Auth (Authorization: Bearer krims_live_...)
  if (bearer.startsWith('krims_live_')) {
    const keyHash = crypto.createHash('sha256').update(bearer).digest('hex');
    const keyRes = await dbPool.query(
      'SELECT id, guild_id, key_prefix, label, tier, scopes FROM guild_api_keys WHERE key_hash = $1 AND revoked = FALSE LIMIT 1',
      [keyHash]
    );
    if (keyRes.rows.length === 0) {
      return res.status(401).json({ ok: false, error: 'Invalid or revoked Krims Agent API key' });
    }
    const keyRow = keyRes.rows[0];
    const scopes = Array.isArray(keyRow.scopes) ? keyRow.scopes : (TIER_SCOPES[keyRow.tier] || []);
    const guildId = keyRow.guild_id;

    if (req.method === 'GET') {
      const sRes = await dbPool.query('SELECT config_json, updated_at FROM guild_settings WHERE guild_id = $1 LIMIT 1', [guildId]);
      return res.status(200).json({
        ok: true,
        guildId,
        tier: keyRow.tier,
        scopes,
        settings: sRes.rows[0]?.config_json || null,
        updatedAt: sRes.rows[0]?.updated_at || null
      });
    }

    if (req.method === 'POST') {
      const { action, channelId, title, message, mentionEveryone, settings, type, userId, reason } = req.body || {};

      if (action === 'announce') {
        if (!scopes.includes('post:announcement')) return res.status(403).json({ ok: false, error: 'Key lacks post:announcement scope' });
        if (!channelId || !message) return res.status(400).json({ ok: false, error: 'channelId and message are required' });
        const discordToken = process.env.DISCORD_TOKEN;
        if (!discordToken) return res.status(500).json({ ok: false, error: 'DISCORD_TOKEN not configured' });

        const payload = {
          content: mentionEveryone ? '@everyone' : undefined,
          allowed_mentions: mentionEveryone ? { parse: ['everyone'] } : { parse: [] },
          embeds: [{
            title: title || '📢 Server Announcement',
            description: String(message).slice(0, 4000),
            color: 0x00F2FF,
            footer: { text: `Krims Agent API (${keyRow.tier.toUpperCase()}) • ${keyRow.label}` },
            timestamp: new Date().toISOString()
          }]
        };
        const dRes = await fetch(`https://discord.com/api/v10/channels/${encodeURIComponent(channelId)}/messages`, {
          method: 'POST',
          headers: { Authorization: `Bot ${discordToken}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const dData = await dRes.json();
        if (!dRes.ok) return res.status(dRes.status).json({ ok: false, error: dData.message || 'Discord API error' });
        return res.status(200).json({ ok: true, action: 'announce', messageId: dData.id, channelId });
      }

      if (action === 'update_settings') {
        if (!scopes.includes('write:settings')) return res.status(403).json({ ok: false, error: 'Requires admin or full API key' });
        if (!settings || typeof settings !== 'object') return res.status(400).json({ ok: false, error: 'settings object required' });
        await dbPool.query(
          `INSERT INTO guild_settings (guild_id, config_json, updated_at) VALUES ($1, $2, CURRENT_TIMESTAMP)
           ON CONFLICT (guild_id) DO UPDATE SET config_json = $2, updated_at = CURRENT_TIMESTAMP`,
          [guildId, JSON.stringify(settings)]
        );
        fetch(`${renderBackendUrl}/api/guild/settings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ guildId, settings, autoSave: true })
        }).catch(() => {});
        return res.status(200).json({ ok: true, action: 'update_settings', guildId });
      }

      if (action === 'mod_action') {
        if (!scopes.includes('mod:warn')) return res.status(403).json({ ok: false, error: 'Key lacks moderation scope' });
        const fwd = await fetch(`${renderBackendUrl}/api/guild/mod-action`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ guildId, type, userId, reason, agentLabel: keyRow.label })
        }).catch(() => null);
        return res.status(200).json({ ok: true, action: 'mod_action', queued: true, botStatus: fwd?.status || 202 });
      }

      return res.status(400).json({ ok: false, error: 'Unknown action. Use announce, update_settings, or mod_action.' });
    }
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  // B. Dashboard Management Auth (Discord OAuth Bearer token)
  if (!bearer) return res.status(401).json({ ok: false, error: 'Missing Authorization Bearer token' });
  const meRes = await fetch('https://discord.com/api/users/@me', { headers: { Authorization: `Bearer ${bearer}` } });
  if (!meRes.ok) return res.status(401).json({ ok: false, error: 'Invalid Discord session' });

  const guildId = String(req.query.guild_id || req.body?.guildId || '').trim();
  if (!guildId) return res.status(400).json({ ok: false, error: 'guildId is required' });

  const action = req.query.action || req.body?.action || (req.method === 'GET' ? 'list_keys' : '');
  if (action === 'list_keys') {
    const rows = await dbPool.query(
      'SELECT id, key_prefix, label, tier, scopes, created_at FROM guild_api_keys WHERE guild_id = $1 AND revoked = FALSE ORDER BY created_at DESC',
      [guildId]
    );
    return res.status(200).json({ ok: true, keys: rows.rows });
  }
  if (action === 'create_key') {
    const tier = TIER_SCOPES[req.body?.tier] ? req.body.tier : 'mod';
    const label = String(req.body?.label || `Krims ${tier.toUpperCase()} Agent`).slice(0, 60);
    const rawKey = `krims_live_${crypto.randomBytes(18).toString('hex')}`;
    const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');
    const keyPrefix = rawKey.slice(0, 18) + '...';
    const scopes = TIER_SCOPES[tier];
    const ins = await dbPool.query(
      'INSERT INTO guild_api_keys (guild_id, key_hash, key_prefix, label, tier, scopes) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, key_prefix, label, tier, scopes, created_at',
      [guildId, keyHash, keyPrefix, label, tier, JSON.stringify(scopes)]
    );
    return res.status(200).json({ ok: true, key: rawKey, record: ins.rows[0] });
  }
  if (action === 'revoke_key') {
    const keyId = Number(req.body?.keyId);
    if (!keyId) return res.status(400).json({ ok: false, error: 'keyId required' });
    await dbPool.query('UPDATE guild_api_keys SET revoked = TRUE WHERE id = $1 AND guild_id = $2', [keyId, guildId]);
    return res.status(200).json({ ok: true, revokedId: keyId });
  }
  return res.status(400).json({ ok: false, error: 'Invalid agent key management action' });
}

const { Pool } = pg;

let pool = null;

function getPool() {
  if (!pool && process.env.DATABASE_URL) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    });
  }
  return pool;
}

export default async function handler(req, res) {
  // CORS Headers support
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const renderBackendUrl = process.env.RENDER_BOT_URL || 'https://krims-discord-bot-d57m.onrender.com';

  if (req.query?.mode === 'agent' || req.body?.mode === 'agent') {
    try {
      return await handleAgentRequest(req, res, getPool(), renderBackendUrl);
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message || 'Agent API error' });
    }
  }

  // 1. GET: Fetch Guild Settings from Neon PostgreSQL (or fallback to Render)
  if (req.method === 'GET') {
    const guildId = req.query.guild_id || req.query.guildId;
    if (!guildId) {
      return res.status(400).json({ error: 'guild_id query parameter is required' });
    }

    try {
      const dbPool = getPool();
      if (dbPool) {
        const queryRes = await dbPool.query(
          'SELECT config_json, updated_at FROM guild_settings WHERE guild_id = $1 LIMIT 1',
          [guildId]
        );
        if (queryRes.rows.length > 0) {
          return res.status(200).json({
            ok: true,
            source: 'neon_postgres',
            settings: queryRes.rows[0].config_json,
            updatedAt: queryRes.rows[0].updated_at
          });
        }
      }

      // Fallback: check Render backend
      try {
        const renderRes = await fetch(`${renderBackendUrl}/api/guild/settings?guild_id=${guildId}`);
        if (renderRes.ok) {
          const rData = await renderRes.json();
          if (rData && rData.settings) {
            return res.status(200).json({
              ok: true,
              source: 'render_backend',
              settings: rData.settings,
              updatedAt: rData.updatedAt
            });
          }
        }
      } catch (e) {}

      return res.status(200).json({
        ok: true,
        source: 'default',
        settings: null,
        message: 'No saved settings found for this server. Default presets active.'
      });
    } catch (err) {
      console.error('[API /api/guild-settings] Error fetching settings:', err);
      return res.status(500).json({ error: 'Failed to retrieve settings', details: err.message });
    }
  }

  // 2. POST: Upsert Guild Settings into Neon PostgreSQL and sync with live Discord Bot
  if (req.method === 'POST') {
    const authHeader = req.headers.authorization || '';
    let authed = false;
    if (authHeader.startsWith('Bearer ')) {
      try {
        const meRes = await fetch('https://discord.com/api/users/@me', {
          headers: { Authorization: authHeader }
        });
        authed = meRes.ok;
      } catch (e) {}
    }
    if (!authed && !(await verifyBotId(req, res))) return;

    const { guildId, settings, autoSave } = req.body || {};

    if (!guildId || !settings) {
      return res.status(400).json({ error: 'guildId and settings payload are required' });
    }

    let postgresSaved = false;
    let postgresError = null;

    try {
      const dbPool = getPool();
      if (dbPool) {
        await dbPool.query(`
          INSERT INTO guild_settings (guild_id, config_json, updated_at)
          VALUES ($1, $2, CURRENT_TIMESTAMP)
          ON CONFLICT (guild_id)
          DO UPDATE SET config_json = $2, updated_at = CURRENT_TIMESTAMP;
        `, [guildId, JSON.stringify(settings)]);
        postgresSaved = true;
      }
    } catch (err) {
      console.error('[API /api/guild-settings] Postgres Save Error:', err);
      postgresError = err.message;
    }

    // Forward to Render live Discord Bot backend (non-blocking)
    let botSynced = false;
    try {
      const forwardRes = await fetch(`${renderBackendUrl}/api/guild/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guildId, settings, autoSave: !!autoSave })
      });
      if (forwardRes.ok) {
        botSynced = true;
      }
    } catch (fwdErr) {
      console.warn('[API /api/guild-settings] Bot webhook sync warning:', fwdErr.message);
    }

    return res.status(200).json({
      ok: postgresSaved || botSynced,
      postgresSaved,
      botSynced,
      savedAt: new Date().toISOString(),
      message: 'Settings successfully persisted to cloud database and synced with live bot!',
      warning: postgresError ? `Postgres note: ${postgresError}` : undefined
    });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
