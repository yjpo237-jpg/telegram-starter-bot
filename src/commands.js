const OWNER_ID = 6895474636

export function registerCommands(bot) {
  // Only your Telegram account can use this bot
  bot.use(async (ctx, next) => {
    if (ctx.from?.id !== OWNER_ID) return
    await next()
  })

  bot.command("start", (ctx) =>
    ctx.reply(
      "Welcome! Send me a Dropbox or TeraBox video link. I support MP4 videos only."
    )
  )

  bot.command("help", (ctx) =>
    ctx.reply(
      "Send a shared Dropbox or TeraBox link.\n\n" +
      "Supported services: Dropbox, TeraBox\n" +
      "Supported format: MP4 only"
    )
  )

  bot.command("id", (ctx) =>
    ctx.reply(`Your Telegram ID: ${ctx.from.id}`)
  )

  bot.on("message:text", async (ctx) => {
    const message = ctx.message.text.trim()

    const isDropbox =
      /https?:\/\/(?:www\.)?dropbox\.com\//i.test(message)

    const isTeraBox =
      /https?:\/\/(?:www\.)?terabox\.(?:com|app|link)\//i.test(message)

    if (!isDropbox && !isTeraBox) {
      return ctx.reply("Please send a valid Dropbox or TeraBox sharing link.")
    }

    const service = isDropbox ? "Dropbox" : "TeraBox"

    await ctx.reply(
      `${service} link received!\n\n` +
      "MP4 download service is not connected yet. " +
      "I need a compatible downloader before I can send the actual video here."
    )
  })
}
