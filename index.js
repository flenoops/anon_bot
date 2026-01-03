require('dotenv').config()
const { Telegraf, Markup } = require('telegraf')

const bot = new Telegraf(process.env.BOT_TOKEN)

bot.start((ctx) => {
  ctx.reply(
    'Напиши своё признание.\n' +
    'Оно будет опубликовано анонимно после модерации.'
  )
})

bot.on('text', async (ctx) => {
  const text = ctx.message.text

  // пересылаем админу
  await bot.telegram.sendMessage(
    process.env.ADMIN_ID,
    `📩 Новое признание:\n\n${text}`,
    Markup.inlineKeyboard([
      Markup.button.callback('✅ Опубликовать', `publish_${ctx.message.message_id}`),
      Markup.button.callback('❌ Отклонить', 'reject')
    ])
  )

  ctx.reply('Принято. После проверки будет опубликовано.')
})

// обработка кнопок
bot.action(/publish_(.+)/, async (ctx) => {
  const messageId = ctx.match[1]

  // текст признания лежит в сообщении выше
  const text = ctx.update.callback_query.message.text.replace('📩 Новое признание:\n\n', '')

  await bot.telegram.sendMessage(
    process.env.CHANNEL_ID,
    `📩 Анонимное признание\n\n${text}\n\n#анонимно`
  )

  await ctx.editMessageReplyMarkup()
  ctx.answerCbQuery('Опубликовано')
})

bot.action('reject', async (ctx) => {
  await ctx.editMessageReplyMarkup()
  ctx.answerCbQuery('Отклонено')
})

bot.launch()
console.log('Бот запущен')