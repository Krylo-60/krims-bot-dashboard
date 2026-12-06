import { verifyBotId } from './_botid.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  if (!(await verifyBotId(req, res))) return;

  const token = process.env.DISCORD_TOKEN;
  if (!token) {
    res.status(500).json({ error: 'DISCORD_TOKEN is not configured in Vercel environment' });
    return;
  }

  const { channelId, title, description, color, footer, thumbnail, buttons } = req.body || {};
  if (!channelId || !title || !description) {
    res.status(400).json({ error: 'channelId, title, and description are required' });
    return;
  }

  let decimalColor = 0x00f2ff;
  if (color) {
    const cleanHex = color.replace('#', '');
    const parsed = parseInt(cleanHex, 16);
    if (!isNaN(parsed)) decimalColor = parsed;
  }

  const footerText = (typeof footer === 'string' && footer.trim().length > 0)
    ? footer.trim()
    : 'Powered by Krims Code AI™ • krims-code.net';

  const embedObj = {
    title: title,
    description: description,
    color: decimalColor,
    footer: {
      text: footerText
    },
    timestamp: new Date().toISOString()
  };

  if (typeof thumbnail === 'string' && /^https?:\/\//i.test(thumbnail.trim())) {
    embedObj.thumbnail = { url: thumbnail.trim() };
  }

  const validButtons = Array.isArray(buttons)
    ? buttons
        .filter((b) => b && typeof b.label === 'string' && b.label.trim() && typeof b.url === 'string' && /^https?:\/\//i.test(b.url.trim()))
        .slice(0, 5)
        .map((b) => ({
          type: 2,
          style: 5,
          label: b.label.trim().slice(0, 80),
          url: b.url.trim()
        }))
    : [];

  const embedPayload = {
    embeds: [embedObj],
    ...(validButtons.length > 0 ? { components: [{ type: 1, components: validButtons }] } : {})
  };

  try {
    const discordRes = await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bot ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(embedPayload)
    });

    if (!discordRes.ok) {
      const errBody = await discordRes.text();
      console.error('Discord API message error:', discordRes.status, errBody);
      res.status(discordRes.status).json({ error: `Discord API error: ${errBody}` });
      return;
    }

    const messageData = await discordRes.json();
    res.status(200).json({ ok: true, messageId: messageData.id });
  } catch (err) {
    console.error('Broadcast handler error:', err);
    res.status(500).json({ error: err.message });
  }
}
