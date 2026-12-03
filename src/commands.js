import { InlineKeyboard } from "grammy"

export function registerCommands(bot) {
  // Only allow your Telegram account
  bot.use((ctx, next) => {
    if (ctx.from?.id !== 6895474636) return
    return next()
  })

  bot.command("start", (ctx) =>
    ctx.reply("Hello! Your TeraBox bot is online. Send me a TeraBox link.")
  )

  bot.command("help", (ctx) =>
    ctx.reply(
      "Send me a TeraBox link. I will detect it and provide an open button."
    )
  )

  bot.command("ping", (ctx) => ctx.reply("pong"))

  bot.command("id", (ctx) =>
    ctx.reply(`Chat ID: ${ctx.chat.id}\nYour ID: ${ctx.from?.id}`)
  )

  bot.on("message:text", async (ctx) => {
    const match = ctx.message.text.match(
      /https?:\/\/[^\s]*terabox[^\s]*/i
    )

    if (!match) {
      return ctx.reply("Please send a valid TeraBox link.")
    }

    const keyboard = new InlineKeyboard().url(
      "Open TeraBox Link",
      match[0]
    )

    await ctx.reply("TeraBox link detected!", {
      reply_markup: keyboard,
    })
  })
}
