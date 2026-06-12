# 🌿 Grow a Garden Stock Notifier Bot

A Discord bot that checks Grow a Garden stock every 5 minutes and posts updates to your server.

---

## Setup Guide

### Step 1 — Create a Discord Bot
1. Go to https://discord.com/developers/applications
2. Click **New Application** → give it a name
3. Go to **Bot** tab → click **Add Bot**
4. Under **Token**, click **Reset Token** and copy it
5. Under **Privileged Gateway Intents**, enable **Server Members Intent**
6. Go to **OAuth2 → URL Generator**:
   - Check `bot` under Scopes
   - Check `Send Messages`, `Embed Links`, `Mention Everyone` under Bot Permissions
   - Open the generated URL and invite the bot to your server

### Step 2 — Get Your Channel ID
1. In Discord, go to **Settings → Advanced → Enable Developer Mode**
2. Right-click the channel you want updates in → **Copy Channel ID**

### Step 3 — Configure the Bot
Open `index.js` and fill in these values at the top:

```js
const config = {
  token: 'YOUR_BOT_TOKEN',       // ← paste your bot token here
  channelId: 'YOUR_CHANNEL_ID',  // ← paste your channel ID here
  ...
};
```

You can also edit the `watchList` array with items you want rare alerts for:
```js
watchList: [
  'Mythical Egg',
  'Godly Sprinkler',
  'Exotic Seed',
  // add more here
],
```

### Step 4 — Install & Run
Make sure you have Node.js installed, then:

```bash
npm install
node index.js
```

---

## What It Does

| Feature | Details |
|---|---|
| 📊 Stock embed | Posts all shop categories every 5 min |
| ⭐ Rare alerts | Pings @here when watchlist items appear |
| ⏱️ Countdowns | Shows restock timers from the API |
| 🧳 Merchant | Shows Traveling Merchant name & arrival time |
| ⚠️ Error handling | Posts a warning if the API goes down |

---

## Switching to GAG2
When a GAG2 API becomes available, just update this line in `index.js`:
```js
apiUrl: 'https://gagstock.gleeze.com/grow-a-garden', // ← swap this URL
```

The rest of the bot will work the same as long as the response format matches.

---

## Keep It Running 24/7
- **Free option**: [Railway](https://railway.app) or [Render](https://render.com)
- **Paid option**: Any VPS (DigitalOcean, Hetzner, etc.)
- **Local**: Run it on your own PC while it's on
