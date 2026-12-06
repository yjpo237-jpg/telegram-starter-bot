import { InlineKeyboard } from "grammy"

const OWNER_ID = 6895474636

export function registerCommands(bot) {
  // Only allow your Telegram account
  bot.use(async (ctx, next) => {
    if (ctx.from?.id !== OWNER_ID) return
    await next()
  })

  bot.command("start", (ctx) =>
    ctx.reply(
      "Welcome! Send me a Dropbox or TeraBox video link. I support MP4 files only."
    )
  )

  bot.command("help", (ctx) =>
    ctx.reply(
      "Send a Dropbox or TeraBox sharing link.\nI will try to retrieve the MP4 video."
    )
  )

  bot.command("id", (ctx) =>
    ctx.reply(`Your Telegram ID: ${ctx.from?.id}`)
  )

  bot.on("message:text", async (ctx) => {
    const text = ctx.message.text

    const isDropbox = /dropbox\.com/i.test(text)
    const isTeraBox = /terabox\.(com|app|link)/i.test(text)

    if (!isDropbox && !isTeraBox) {
      return ctx.reply("Please send a valid Dropbox or TeraBox link.")
    }

    await ctx.reply(
      "Link received. MP4 downloading is not configured yet. A compatible download service is needed before I can send the actual video."
    )
  })
}
