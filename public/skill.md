---
name: krims-code-cli
description: Control and automate a Discord server managed by Krims Code AI using the krims-code CLI and per-server Krims Agent API keys (krims_live_...). Use when an AI agent needs to read server settings/telemetry, post announcements, update AutoMod/leveling config, or run moderation actions safely.
---

# Krims Code CLI & Agent API Skill

Use this skill to let AI coding agents safely manage a Discord server through **Krims Code AI™** without ever touching a raw Discord bot token.

## 1. Authentication (`KRIMS_API_KEY`)
1. Generate a per-server key inside **`https://dash.krims-code.net/`** under **🤖 Krims AI Agent API Keys**.
2. Choose a permission tier:
   - **`mod`**: `read:telemetry`, `read:settings`, `post:announcement`, `mod:warn`, `mod:timeout`, `mod:purge`
   - **`admin`**: All `mod` scopes + `write:settings`, `manage:channels`, `manage:roles`
   - **`full`**: All `admin` scopes + `manage:keys`, `full:control`
3. Set the key in your environment (never commit it to git or print it in logs):
   ```bash
   export KRIMS_API_KEY="krims_live_..."
   ```

## 2. Base Endpoint
`https://www.krims-code.net/api/agent`

Always pass:
```
Authorization: Bearer $KRIMS_API_KEY
Content-Type: application/json
```

## 3. Supported Actions

### Read Server Settings & Telemetry (`mod` | `admin` | `full`)
```bash
curl -s https://www.krims-code.net/api/agent \
  -H "Authorization: Bearer $KRIMS_API_KEY"
```

### Post Announcement (`mod` | `admin` | `full`)
```bash
curl -s -X POST https://www.krims-code.net/api/agent \
  -H "Authorization: Bearer $KRIMS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "announce",
    "channelId": "<CHANNEL_ID>",
    "title": "📢 Update Title",
    "message": "Your announcement body here.",
    "mentionEveryone": true
  }'
```

### Update Server Settings (`admin` | `full`)
```bash
curl -s -X POST https://www.krims-code.net/api/agent \
  -H "Authorization: Bearer $KRIMS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "update_settings",
    "settings": { "automodEnabled": true, "aiEnabled": true }
  }'
```

### Run Moderation Action (`mod` | `admin` | `full`)
```bash
curl -s -X POST https://www.krims-code.net/api/agent \
  -H "Authorization: Bearer $KRIMS_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "mod_action",
    "type": "warn",
    "userId": "<DISCORD_USER_ID>",
    "reason": "Rule violation"
  }'
```

## 4. Security Rules
- Never hardcode `krims_live_...` keys in source files or public repositories.
- Use the lowest tier (`mod` vs `admin` vs `full`) needed for the task.
- Revoke compromised keys immediately in `https://dash.krims-code.net/`.
