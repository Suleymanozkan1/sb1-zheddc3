"""Ayarların ve filtre listelerinin tek merkezi.

.env dosyasından değerleri okur. Anahtar-kelime / ticker listelerini
buradan kolayca düzenleyebilirsin.
"""
import os
import re

from dotenv import load_dotenv

load_dotenv()


def _get(name: str, default: str = "") -> str:
    return (os.getenv(name) or default).strip()


# --- Telegram hesabı (userbot) ---
API_ID = int(_get("TG_API_ID", "0") or "0")
API_HASH = _get("TG_API_HASH")
SESSION = _get("TG_SESSION")

# --- Kaynak kanallar ---
# "@a, @b" -> ["@a", "@b"]  (sayısal id verilmişse int'e çevrilir)
def _parse_targets(raw: str):
    items = []
    for part in raw.split(","):
        part = part.strip()
        if not part:
            continue
        # -100123... veya 123... gibi sayısal id
        if re.fullmatch(r"-?\d+", part):
            items.append(int(part))
        else:
            items.append(part)
    return items


TARGET_CHATS = _parse_targets(_get("TARGET_CHATS"))

# --- Bildirim botu ---
BOT_TOKEN = _get("BOT_TOKEN")
USER_CHAT_ID = _get("USER_CHAT_ID")

# --- Filtre ayarları ---
REQUIRE_KEYWORD = _get("REQUIRE_KEYWORD", "true").lower() != "false"
DEDUP_WINDOW = int(_get("DEDUP_WINDOW", "200") or "200")

# Coin ticker'ı yakalayan regex'ler (SLXUSDT, ALLOUSDT, $BTC ...)
TICKER_REGEX = re.compile(r"\b([A-Z0-9]{2,12})USDT\b|\$([A-Z]{2,10})\b")

# Sinyal niyetini gösteren anahtar kelimeler (küçük harfe çevrilmiş metinde aranır).
# İhtiyaca göre buraya ekleme/çıkarma yapabilirsin.
SIGNAL_KEYWORDS = [
    "long", "short", "giriş", "giris", "girerim", "girmem", "gir ",
    "hedef", "target", "stop", " sl ", " tp ", "sl:", "tp:",
    "alım", "alim", "satış", "satis", "operasyon", "roket", "roketli",
    "iğne", "igne", "salacağı", "salacagi", "salar", "çekilcek", "cekilcek",
    "pompa", "dump", "pump", "kaldıraç", "kaldirac", "lev", "kar al",
    "dip", "tepe", "breakout", "kırılım", "kirilim", "işlem", "islem",
]

# Bu kelimeler geçen mesajlar sinyal OLMASA da yön tahmini için kullanılır.
LONG_HINTS = ["long", "alım", "alim", "roket", "pump", "pompa", "yeşil", "yesil", "yukarı", "yukari"]
SHORT_HINTS = ["short", "satış", "satis", "dump", "düşüş", "dusus", "aşağı", "asagi", "kırmızı", "kirmizi"]
