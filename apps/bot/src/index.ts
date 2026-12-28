import { Bot } from 'grammy';

const token = process.env.BOT_TOKEN;
if (!token) {
  console.error('BOT_TOKEN topilmadi. Muhit ozgaruvchisini sozlang.');
  process.exit(1);
}

const bot = new Bot(token);
bot.command('start', async (ctx) => {
  await ctx.reply('Mafia Platformga xush kelibsiz! Oyin xonalari tez orada ishga tushadi.');
});
bot.command('help', async (ctx) => {
  await ctx.reply('Buyruqlar: /start — boshlash, /help — yordam.');
});
bot.catch((error) => console.error('Bot xatosi:', error));
await bot.start();
