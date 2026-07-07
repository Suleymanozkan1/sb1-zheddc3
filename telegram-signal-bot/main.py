"""Okan Keklik sinyal takip botu (ana çalışan dosya).

Akış:
  1) Senin hesabınla (userbot) hedef kanal/gruba bağlanır.
  2) Her yeni mesajı kural tabanlı filtreden geçirir (signal_filter).
  3) Sinyal olanları, ayrı bir BotFather botu üzerinden sana ÖZELDEN atar.

Çalıştırma:
  python main.py
"""
import asyncio
import io
import logging

import httpx
from telethon import TelegramClient, events
from telethon.sessions import StringSession

import config
import signal_filter

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)
log = logging.getLogger("signal-bot")

API_BASE = f"https://api.telegram.org/bot{config.BOT_TOKEN}"


# ----------------------------------------------------------------------
#  Bildirim botu (BotFather) ile senin özeline mesaj/foto gönderme
# ----------------------------------------------------------------------
async def send_text(client: httpx.AsyncClient, chat_id: str, text: str):
    r = await client.post(
        f"{API_BASE}/sendMessage",
        json={"chat_id": chat_id, "text": text,
              "parse_mode": "HTML", "disable_web_page_preview": True},
    )
    if r.status_code != 200:
        log.warning("sendMessage başarısız: %s", r.text)


async def send_photo(client: httpx.AsyncClient, chat_id: str, photo: bytes, caption: str):
    files = {"photo": ("chart.jpg", photo, "image/jpeg")}
    data = {"chat_id": chat_id, "caption": caption, "parse_mode": "HTML"}
    r = await client.post(f"{API_BASE}/sendPhoto", data=data, files=files)
    if r.status_code != 200:
        log.warning("sendPhoto başarısız: %s", r.text)


# ----------------------------------------------------------------------
#  Bildirim metnini biçimlendir
# ----------------------------------------------------------------------
def build_caption(meta: "signal_filter.SignalMeta", source: str, text: str, link: str) -> str:
    coins = ", ".join(meta.coins) if meta.coins else "-"
    lines = ["🚨 <b>Olası Sinyal</b>"]
    if source:
        lines[0] += f" — {source}"
    lines.append(f"💠 Coin: <b>{coins}</b>")
    if meta.direction:
        arrow = "🟢" if meta.direction == "LONG" else "🔴"
        lines.append(f"{arrow} Yön: <b>{meta.direction}</b>")
    body = text.strip()
    if len(body) > 700:
        body = body[:700] + "…"
    if body:
        lines.append("")
        lines.append(_escape(body))
    if link:
        lines.append("")
        lines.append(f'🔗 <a href="{link}">Orijinal mesaja git</a>')
    return "\n".join(lines)


def _escape(s: str) -> str:
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def message_link(chat, msg_id: int) -> str:
    """t.me linki üretir (public kanal ise @kullanıcı, değilse c/<id> formatı)."""
    username = getattr(chat, "username", None)
    if username:
        return f"https://t.me/{username}/{msg_id}"
    cid = getattr(chat, "id", None)
    if cid is not None:
        internal = str(cid).replace("-100", "").lstrip("-")
        return f"https://t.me/c/{internal}/{msg_id}"
    return ""


# ----------------------------------------------------------------------
#  Ana
# ----------------------------------------------------------------------
async def main():
    if not config.API_ID or not config.API_HASH:
        raise SystemExit("TG_API_ID / TG_API_HASH eksik (.env). my.telegram.org'dan al.")
    if not config.SESSION:
        raise SystemExit("TG_SESSION eksik. Önce `python login.py` çalıştırıp .env'e ekle.")
    if not config.BOT_TOKEN:
        raise SystemExit("BOT_TOKEN eksik (.env). @BotFather'dan bir bot aç.")
    if not config.TARGET_CHATS:
        raise SystemExit("TARGET_CHATS eksik (.env). Takip edilecek kanal/grubu gir.")

    http = httpx.AsyncClient(timeout=30)
    userbot = TelegramClient(StringSession(config.SESSION), config.API_ID, config.API_HASH)

    # --- Bildirim botu: /start yakalayıp chat_id'yi loglar (ilk kurulum kolaylığı) ---
    async def poll_bot_updates():
        """USER_CHAT_ID boşsa, bota /start yazan kişinin chat_id'sini bulmaya çalışır."""
        if config.USER_CHAT_ID:
            return
        log.info("USER_CHAT_ID boş. Bota Telegram'da /start yaz; chat_id burada görünecek.")
        offset = 0
        while not config.USER_CHAT_ID:
            try:
                r = await http.get(f"{API_BASE}/getUpdates",
                                   params={"offset": offset, "timeout": 30}, timeout=40)
                for upd in r.json().get("result", []):
                    offset = upd["update_id"] + 1
                    msg = upd.get("message") or upd.get("channel_post")
                    if msg and "chat" in msg:
                        cid = msg["chat"]["id"]
                        log.info("👉 Bulunan chat_id: %s  (bunu .env -> USER_CHAT_ID'ye yaz)", cid)
                        # oturum boyunca kullan
                        config.USER_CHAT_ID = str(cid)
                        await send_text(http, str(cid),
                                        "✅ Bağlandık! Bundan sonra sinyaller buraya gelecek.")
                        return
            except Exception as e:  # noqa: BLE001
                log.debug("getUpdates hatası: %s", e)
                await asyncio.sleep(3)

    @userbot.on(events.NewMessage(chats=config.TARGET_CHATS))
    async def handler(event: events.NewMessage.Event):
        text = event.message.message or ""
        has_photo = bool(event.message.photo)
        ok, meta = signal_filter.is_signal(text, has_photo)
        if not ok:
            return
        if signal_filter.is_duplicate(text):
            log.info("Tekrar sinyal atlandı (%s)", ", ".join(meta.coins))
            return
        if not config.USER_CHAT_ID:
            log.warning("Sinyal bulundu ama USER_CHAT_ID yok; bota /start yaz.")
            return

        chat = await event.get_chat()
        source = getattr(chat, "title", None) or getattr(chat, "username", "") or "Kaynak"
        link = message_link(chat, event.message.id)
        caption = build_caption(meta, source, text, link)

        log.info("SİNYAL → coin=%s yön=%s neden=%s",
                 ",".join(meta.coins), meta.direction or "-", meta.reason)

        if has_photo:
            try:
                buf = io.BytesIO()
                await event.message.download_media(file=buf)
                await send_photo(http, config.USER_CHAT_ID, buf.getvalue(), caption)
                return
            except Exception as e:  # noqa: BLE001
                log.warning("Foto indirilemedi, metin gönderiliyor: %s", e)
        await send_text(http, config.USER_CHAT_ID, caption)

    await userbot.start()
    me = await userbot.get_me()
    log.info("Userbot bağlandı: %s", me.username or me.first_name)
    log.info("Takip edilen kaynaklar: %s", config.TARGET_CHATS)

    await asyncio.gather(
        poll_bot_updates(),
        userbot.run_until_disconnected(),
    )


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        pass
