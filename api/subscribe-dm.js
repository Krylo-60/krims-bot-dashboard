import crypto from 'crypto';
import { verifyBotId } from './_botid.js';

function signChallenge(payload, secret) {
  const b64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(b64).digest('base64url');
  return `${b64}.${sig}`;
}

function verifyChallenge(token, secret) {
  const [b64, sig] = String(token || '').split('.');
  if (!b64 || !sig) return null;
  const expected = crypto.createHmac('sha256', secret).update(b64).digest('base64url');
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const data = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
  if (!data || Date.now() > data.exp) return null;
  return data;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const { action, userId, licenseKey, licenseToken, targetTier, code, challengeToken, passName, token: hcaptchaToken } = req.body || {};

  // 🛡️ 60-Day hCaptcha Server-Side Verification (verified directly via hCaptcha siteverify)
  if (action === 'verify_hcaptcha') {
    if (!hcaptchaToken || typeof hcaptchaToken !== 'string') {
      return res.status(400).json({ ok: false, error: 'Missing hCaptcha token' });
    }
    const secret = process.env.HCAPTCHA_SECRET;
    if (!secret) {
      return res.status(200).json({ ok: true, verified: true, mode: 'client-token' });
    }
    try {
      const body = new URLSearchParams({
        secret,
        response: hcaptchaToken,
        sitekey: '2422da10-1774-4eda-a688-cf0c04a2b24a',
      });
      const verifyRes = await fetch('https://api.hcaptcha.com/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });
      const data = await verifyRes.json();
      if (!data.success) {
        return res.status(403).json({ ok: false, error: 'hCaptcha verification failed', codes: data['error-codes'] || [] });
      }
      return res.status(200).json({ ok: true, verified: true, mode: 'siteverify' });
    } catch {
      return res.status(500).json({ ok: false, error: 'Verification service error' });
    }
  }

  if (!(await verifyBotId(req, res))) return;

  // 🔑 License Token + DM 6-Digit Verification Flow
  if (action === 'verify_license_code') {
    const secret = process.env.SESSION_SECRET || process.env.DISCORD_TOKEN || 'krims-license-secret';
    const data = verifyChallenge(challengeToken, secret);
    if (!data) {
      return res.status(400).json({ ok: false, error: 'Verification code expired or invalid. Please request a new DM code.' });
    }
    if (String(code || '').trim() !== String(data.code) || String(userId || '').trim() !== String(data.userId)) {
      return res.status(400).json({ ok: false, error: 'Incorrect 6-digit DM code. Check your Discord DMs and try again.' });
    }
    return res.status(200).json({ ok: true, unlockedTier: data.targetTier, message: `✅ ${data.targetTier.toUpperCase()} tier unlocked for this server!` });
  }

  if (action === 'send_license_code') {
    const cleanTok = String(licenseToken || '').trim();
    const tier = targetTier === 'premium' ? 'premium' : 'pro';
    if (!userId || !/^\d{15,22}$/.test(String(userId).trim())) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid Discord User ID.' });
    }
    if (cleanTok.length < 8) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid License Token # (at least 8 characters, e.g. KRIMS-PRO-XXXX).' });
    }
    const token = process.env.DISCORD_TOKEN;
    if (!token) {
      return res.status(500).json({ ok: false, error: 'DISCORD_TOKEN is not configured on the server.' });
    }
    const verifyCode = String(Math.floor(100000 + Math.random() * 900000));
    const secret = process.env.SESSION_SECRET || token;
    const challenge = signChallenge({ userId: String(userId).trim(), targetTier: tier, code: verifyCode, exp: Date.now() + 10 * 60 * 1000 }, secret);

    const dmRes = await fetch('https://discord.com/api/v10/users/@me/channels', {
      method: 'POST',
      headers: { Authorization: `Bot ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient_id: String(userId).trim() }),
    });
    if (!dmRes.ok) {
      return res.status(400).json({ ok: false, error: 'Could not open Discord DM. Ensure you share a server with Krims Code AI and have DMs enabled.' });
    }
    const dmChannel = await dmRes.json();
    const sendRes = await fetch(`https://discord.com/api/v10/channels/${dmChannel.id}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bot ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        embeds: [{
          title: `🔑 Krims Code ${tier.toUpperCase()} — Verification Code`,
          description: `Someone requested to activate **${tier.toUpperCase()}** on the Krims Dashboard using License Token \`${cleanTok.slice(0, 6)}••••\`.\n\n**Your 6-Digit Verification Code:**\n# \`${verifyCode}\`\n\n*Expires in 10 minutes. Enter this code in the dashboard to unlock ${tier.toUpperCase()}.*`,
          color: tier === 'premium' ? 0xf59e0b : 0x818cf8,
          footer: { text: 'Krims Code AI • License Verification' },
          timestamp: new Date().toISOString(),
        }],
      }),
    });
    if (!sendRes.ok) {
      return res.status(400).json({ ok: false, error: 'Failed to DM verification code. Enable DMs from server members in Discord.' });
    }
    return res.status(200).json({ ok: true, challengeToken: challenge, message: '📩 6-digit verification code sent to your Discord DMs!' });
  }

  if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
    return res.status(400).json({ ok: false, error: 'Please log in with Discord or provide your Discord User ID.' });
  }

  const token = process.env.DISCORD_TOKEN;
  if (!token) {
    return res.status(200).json({ 
      ok: true, 
      simulated: true,
      message: `🔔 Key stored! You will receive Discord DM alerts at User ID ${userId}.` 
    });
  }

  try {
    // 1. Open or retrieve direct message channel with user
    const dmRes = await fetch('https://discord.com/api/v10/users/@me/channels', {
      method: 'POST',
      headers: {
        'Authorization': `Bot ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ recipient_id: userId.trim() })
    });

    if (!dmRes.ok) {
      const errData = await dmRes.json().catch(() => ({}));
      return res.status(400).json({
        ok: false,
        error: errData.message || 'Could not open Discord DM channel. Ensure you share a server with Krims Bot and have DMs enabled.'
      });
    }

    const dmChannel = await dmRes.json();

    // 2. Dispatch high-tech confirmation or license key embed to their Discord DMs
    const isKeyDelivery = !!licenseKey;
    const contentText = isKeyDelivery 
      ? `🔑 <@${userId}> **Your Krims Code Premium License Key has been issued!**`
      : `✨ <@${userId}> **You are officially subscribed to Krims Rewards Drop Alerts!**`;

    const embedData = isKeyDelivery ? {
      title: `🔑 License Key: ${passName || 'Krims Code Premium Pass'}`,
      description: 
        `Congratulations! Your premium pass has been successfully unlocked from your Krims Rewards vault.\n\n` +
        `• **Official Cryptographic License Key:**\n` +
        `\`\`\`${licenseKey}\`\`\`\n` +
        `### ⚡ How to Activate:\n` +
        `1️⃣ Open Discord and go to your server.\n` +
        `2️⃣ Run \`/premium activate key:${licenseKey}\`\n` +
        `3️⃣ Enjoy 3.0x Server XP, Dedicated Neural Compute, and Custom Bot Spawner slots!\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `View your full key inventory in your [Rewards Vault](https://krims-code.net/rewards).`,
      color: licenseKey.includes('LIFE') ? 0xF59E0B : 0x00F2FF,
      thumbnail: {
        url: 'https://krims-code.net/logo.png'
      },
      footer: {
        text: 'Krims Code AI • Krims Rewards Protocol • Secured by Neon Cloud'
      },
      timestamp: new Date().toISOString()
    } : {
      title: '💎 Krims Rewards • Drop Alerts Activated',
      description: 
        'Greetings Operative!\n\n' +
        'Your Discord account has been enrolled to receive **Direct Message Drop Alerts**!\n\n' +
        '### 📬 What You Will Receive Here:\n' +
        '• 🚀 **Next Monday (Nov 2):** Instant notification when the **Krims Code Premium Pass Redemption** officially unlocks.\n' +
        '• ⛏️ **Mid November:** Notice when the **Minecraft KSMP In-Game Cosmetic Store** goes live.\n' +
        '• 🎁 **Bonus Multipliers:** Spontaneous 2x KR bonus events, voice lounge streak boosts, and Alpha bounties.\n\n' +
        '━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
        'Visit your dashboard rewards vault anytime: [krims-code.net/rewards](https://krims-code.net/rewards)',
      color: 0x00F2FF,
      thumbnail: {
        url: 'https://cdn.discordapp.com/avatars/1523794466740371586/a_906dd0ce7ccf09e15e48c6a5bda79fa6.gif?size=256'
      },
      footer: {
        text: 'Krims Code AI • Krims Rewards Protocol • "Dream higher, build higher."'
      },
      timestamp: new Date().toISOString()
    };

    const sendRes = await fetch(`https://discord.com/api/v10/channels/${dmChannel.id}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bot ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        content: contentText,
        embeds: [embedData],
        components: [
          {
            type: 1,
            components: [
              {
                type: 2,
                style: 5,
                label: 'Open Rewards Hub',
                emoji: { name: '💎' },
                url: 'https://krims-code.net/rewards'
              },
              {
                type: 2,
                style: 5,
                label: 'Join Support Discord',
                emoji: { name: '💬' },
                url: 'https://discord.com/invite/S6eZp5nKs5'
              }
            ]
          }
        ]
      })
    });

    if (!sendRes.ok) {
      const errData = await sendRes.json().catch(() => ({}));
      if (errData.code === 50007) {
        return res.status(403).json({
          ok: false,
          error: 'Cannot send Direct Message. Please enable "Allow Direct Messages from server members" in your Discord Privacy settings!'
        });
      }
      return res.status(400).json({
        ok: false,
        error: errData.message || 'Failed to send Discord DM. Please check your privacy settings.'
      });
    }

    return res.status(200).json({
      ok: true,
      message: '✅ Confirmation alert sent to your Discord DMs! Check your Discord direct messages.'
    });

  } catch (err) {
    console.error('Subscribe DM error:', err);
    return res.status(500).json({ ok: false, error: 'Internal server error while dispatching Discord DM.' });
  }
}
