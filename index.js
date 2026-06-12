const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const fetch = require('node-fetch');

// ============================================
//  CONFIG — fill these in before running
// ============================================
const config = {
  token: 'YOUR_BOT_TOKEN',           MTQ0OTA0MjQwMjA2ODEzNjEzOQ.GSVTDU.oY0c_R3GdBmsoyj265fAy_fWBGSZQGb0N3TyKY
  channelId: 'YOUR_CHANNEL_ID',      1515071264656724058
  checkInterval: 5 * 60 * 1000,      // 5 minutes in ms

  // Add items you want EXTRA @here pings for (rare items)
  watchList: [
    'Mythical Egg',
    'Godly Sprinkler',
    'Exotic Seed',
    'Master Sprinkler',
    'Recall Wrench',
  ],

  // API endpoint — swap to GAG2 endpoint when available
  apiUrl: 'https://growagardenapi.vercel.app/api/stock/GetStock',
};
// ============================================

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

// Category emoji map
const EMOJI = {
  seed: '🌱',
  gear: '🔧',
  egg: '🥚',
  cosmetics: '✨',
  honey: '🍯',
  travelingmerchant: '🧳',
};

// Category display names
const CATEGORY_NAMES = {
  seed: 'Seeds',
  gear: 'Gear Shop',
  egg: 'Egg Shop',
  cosmetics: 'Cosmetics',
  honey: 'Honey Shop',
  travelingmerchant: 'Traveling Merchant',
};

let lastStockSnapshot = {};
let isFirstRun = true;

async function fetchStock() {
  const res = await fetch(config.apiUrl, { timeout: 10000 });
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  const json = await res.json();
  return json.data;
}

function buildEmbed(stock) {
  const embed = new EmbedBuilder()
    .setTitle('🌿 Grow a Garden — Stock Update')
    .setColor(0x57f287)
    .setTimestamp()
    .setFooter({ text: 'Updates every 5 minutes' });

  for (const [category, data] of Object.entries(stock)) {
    if (!data || !data.items || data.items.length === 0) continue;

    const emoji = EMOJI[category] || '📦';
    const name = CATEGORY_NAMES[category] || category;

    const itemLines = data.items
      .map(item => `${item.emoji || '▪️'} **${item.name}** x${item.quantity}`)
      .join('\n');

    const countdown = data.countdown ? `\n⏱️ Restocks in: \`${data.countdown}\`` : '';

    // Traveling merchant special case
    const merchantInfo = data.merchantName
      ? `\n🧳 Merchant: **${data.merchantName}**`
      : '';
    const appearInfo = data.appearIn
      ? `\n⏳ Appears in: \`${data.appearIn}\``
      : '';

    embed.addFields({
      name: `${emoji} ${name}`,
      value: itemLines + countdown + merchantInfo + appearInfo || 'No items',
      inline: true,
    });
  }

  return embed;
}

function getNewWatchlistItems(stock) {
  const hits = [];

  for (const [category, data] of Object.entries(stock)) {
    if (!data || !data.items) continue;
    for (const item of data.items) {
      const key = `${category}:${item.name}`;
      const wasPresent = lastStockSnapshot[key];
      if (!wasPresent && config.watchList.includes(item.name)) {
        hits.push({ category, item });
      }
    }
  }

  return hits;
}

function snapshotStock(stock) {
  const snap = {};
  for (const [category, data] of Object.entries(stock)) {
    if (!data || !data.items) continue;
    for (const item of data.items) {
      snap[`${category}:${item.name}`] = true;
    }
  }
  return snap;
}

async function checkAndPost() {
  const channel = client.channels.cache.get(config.channelId);
  if (!channel) return console.error('Channel not found!');

  try {
    console.log(`[${new Date().toLocaleTimeString()}] Fetching stock...`);
    const stock = await fetchStock();

    // Check for watchlist hits (new items that weren't there before)
    const watchHits = isFirstRun ? [] : getNewWatchlistItems(stock);

    // Post the full stock embed
    const embed = buildEmbed(stock);
    await channel.send({ embeds: [embed] });

    // Post a separate alert for rare watchlist items
    if (watchHits.length > 0) {
      const alertLines = watchHits
        .map(({ item }) => `⭐ **${item.name}** x${item.quantity}`)
        .join('\n');

      await channel.send({
        content: `@here 🚨 **Rare item(s) in stock!**\n${alertLines}`,
        embeds: [],
      });
    }

    // Update snapshot
    lastStockSnapshot = snapshotStock(stock);
    isFirstRun = false;

    console.log(`[${new Date().toLocaleTimeString()}] Stock posted.`);
  } catch (err) {
    console.error(`[${new Date().toLocaleTimeString()}] Error:`, err.message);
    await channel.send({
      content: `⚠️ Failed to fetch stock: \`${err.message}\``,
    }).catch(() => {});
  }
}

client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  console.log(`📡 Watching: ${config.watchList.join(', ')}`);
  console.log(`⏰ Checking every 5 minutes\n`);

  // Run immediately, then every 5 min
  checkAndPost();
  setInterval(checkAndPost, config.checkInterval);
});

client.login(config.token);
