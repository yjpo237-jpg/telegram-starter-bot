import { InputFile } from "grammy"

const OWNER_ID = 6895474636
const MAX_SIZE = 45 * 1024 * 1024

export function registerCommands(bot) {
  bot.use(async (ctx, next) => {
    if (ctx.from?.id !== OWNER_ID) return
    await next()
  })

  bot.command("start", (ctx) =>
    ctx.reply(
      "MP4 Downloader ready!\n\nSend me a Dropbox or TeraBox sharing link."
    )
  )

  bot.command("help", (ctx) =>
    ctx.reply(
      "Supported: MP4 videos only.\nDropbox: download support included.\nTeraBox: requires a compatible resolver."
    )
  )

  bot.on("message:text", async (ctx) => {
    const link = ctx.message.text.trim()

    if (!/^https?:\/\//i.test(link)) return

    const isDropbox = /dropbox\.com/i.test(link)
    const isTeraBox = /terabox\.(com|app|link)/i.test(link)

    if (!isDropbox && !isTeraBox) {
      return ctx.reply("Send a Dropbox or TeraBox sharing link.")
    }

    if (isTeraBox) {
      return ctx.reply(
        "TeraBox link received. A compatible TeraBox resolver is required before I can retrieve the MP4."
      )
    }

    const status = await ctx.reply("Retrieving your Dropbox video...")

    try {
      const url = new URL(link)
      url.searchParams.set("dl", "1")

      const response = await fetch(url, {
        redirect: "follow",
        signal: AbortSignal.timeout(120000)
      })

      if (!response.ok) {
        throw new Error(`Dropbox returned HTTP ${response.status}`)
      }

      const contentType =
        response.headers.get("content-type") || ""

      const size = Number(
        response.headers.get("content-length") || 0
      )

      if (size > MAX_SIZE) {
        throw new Error("Video exceeds the 45 MB limit.")
      }

      if (
        !contentType.includes("video/") &&
        !contentType.includes("octet-stream")
      ) {
        throw new Error("The shared link did not return a video.")
      }

      const data = Buffer.from(await response.arrayBuffer())

      if (data.length > MAX_SIZE) {
        throw new Error("Video exceeds the 45 MB limit.")
      }

      // MP4 files normally contain an ftyp signature.
      if (data.subarray(4, 8).toString() !== "ftyp") {
        throw new Error("The downloaded file is not an MP4.")
      }

      await ctx.replyWithVideo(
        new InputFile(data, "video.mp4"),
        { supports_streaming: true }
      )

      await ctx.api.deleteMessage(
        ctx.chat.id,
        status.message_id
      )
    } catch (error) {
      await ctx.reply(
        `Download failed: ${error.message}`
      )
    }
  })
}
