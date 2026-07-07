"""Kural tabanlı sinyal sınıflandırıcı.

Amaç: Okan Keklik'in ÇOK sayıdaki mesajı arasından yalnızca "sinyal"
niteliğindekileri yakalamak; günaydın/teşekkür/sohbet gibi gürültüyü elemek.

Bir mesajın sinyal sayılması için:
  1) İçinde bir coin ticker'ı olmalı (SLXUSDT, ALLOUSDT, $BTC ...)  -> ZORUNLU
  2) İçinde en az bir yön/aksiyon anahtar kelimesi olmalı (long/short/hedef...)
     (REQUIRE_KEYWORD=false ise grafik + ticker de yeterli sayılır.)
Grafik/resim varlığı skoru güçlendirir ama tek başına şart değildir.
"""
from collections import deque
from dataclasses import dataclass, field
import re

import config


@dataclass
class SignalMeta:
    is_signal: bool
    coins: list = field(default_factory=list)
    direction: str = ""          # "LONG" | "SHORT" | ""
    matched_keywords: list = field(default_factory=list)
    reason: str = ""


def find_tickers(text: str) -> list:
    """Metindeki coin sembollerini döndürür (tekrarsız, sırayı korur)."""
    coins = []
    for m in config.TICKER_REGEX.finditer(text or ""):
        sym = m.group(1) or m.group(2)
        if not sym:
            continue
        # $USDT / USDTUSDT gibi anlamsızları ele
        if sym in ("USDT", "USD"):
            continue
        if sym not in coins:
            coins.append(sym)
    return coins


def guess_direction(low: str) -> str:
    long_hit = any(h in low for h in config.LONG_HINTS)
    short_hit = any(h in low for h in config.SHORT_HINTS)
    if short_hit and not long_hit:
        return "SHORT"
    if long_hit and not short_hit:
        return "LONG"
    # ikisi de geçiyorsa (örn. "long girmem, short girerim") son geçeni al
    if long_hit and short_hit:
        li = max(low.rfind(h) for h in config.LONG_HINTS if h in low)
        si = max(low.rfind(h) for h in config.SHORT_HINTS if h in low)
        return "SHORT" if si > li else "LONG"
    return ""


def classify(text: str, has_photo: bool = False) -> SignalMeta:
    text = text or ""
    low = text.lower()

    coins = find_tickers(text)
    if not coins:
        return SignalMeta(is_signal=False, reason="ticker yok")

    matched = [k for k in config.SIGNAL_KEYWORDS if k in low]

    if config.REQUIRE_KEYWORD and not matched:
        # ticker var ama yön/aksiyon kelimesi yok -> muhtemelen sohbet
        if has_photo:
            # grafik + ticker: zayıf sinyal, yine de geçir
            return SignalMeta(
                is_signal=True, coins=coins, direction=guess_direction(low),
                matched_keywords=[], reason="ticker + grafik",
            )
        return SignalMeta(is_signal=False, coins=coins, reason="anahtar kelime yok")

    return SignalMeta(
        is_signal=True,
        coins=coins,
        direction=guess_direction(low),
        matched_keywords=matched,
        reason="ticker + anahtar kelime" + (" + grafik" if has_photo else ""),
    )


# --- Tekrar (dedup) kontrolü: kanal + grup aynı içeriği forward'larsa ikinci gitmesin ---
_seen = deque(maxlen=config.DEDUP_WINDOW)
_seen_set = set()


def _norm(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").lower()).strip()


def is_duplicate(text: str) -> bool:
    key = _norm(text)
    if not key:
        return False
    if key in _seen_set:
        return True
    if len(_seen) == _seen.maxlen and _seen:
        old = _seen.popleft()
        _seen_set.discard(old)
    _seen.append(key)
    _seen_set.add(key)
    return False


def is_signal(text: str, has_photo: bool = False):
    """Kısa yol: (bool, SignalMeta) döner."""
    meta = classify(text, has_photo)
    return meta.is_signal, meta
