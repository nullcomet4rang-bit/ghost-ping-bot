require("dotenv").config();

const {
    Client,
    GatewayIntentBits,
    Partials
} = require("discord.js");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ],
    partials: [
        Partials.Message,
        Partials.Channel
    ]
});

const messageCache = new Map();

client.on("messageCreate", message => {
    if (message.author.bot) return;
    if (message.mentions.users.size === 0) return;

    messageCache.set(message.id, {
        author: message.author,
        content: message.content,
        mentions: [...message.mentions.users.values()]
    });
});

client.on("messageDelete", async message => {
    const data = messageCache.get(message.id);
    if (!data) return;

    messageCache.delete(message.id);

    const mentionText = data.mentions
        .map(user => `<@${user.id}>`)
        .join(" ");

    await message.channel.send(
        `${mentionText}\n` +
        `**${data.author.username}님이 고스트 핑을 보냈습니다!**\n` +
        `메시지 내용: ${data.content}`
    );
});

client.once("clientReady", () => {
    console.log(`${client.user.tag} 온라인!`);
});

client.login(process.env.DISCORD_TOKEN);