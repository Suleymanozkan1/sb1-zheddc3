# Okan Keklik — Telegram Sinyal Takip Botu

Okan Keklik'in Telegram kanalını/grubunu takip eder; **sadece sinyal**
niteliğindeki paylaşımları (coin + long/short/hedef yorumu + grafik) yakalayıp
sana **özelden** bildirim atar. Günaydın/teşekkür/sohbet gibi mesajlar filtrelenir.

## Neden "userbot" gerekiyor?
Normal bir BotFather botu, yalnızca **admin olduğu** kanalları okuyabilir.
Okan Keklik'in kanalına bot ekleyemezsin. Bu yüzden mesajları **senin kendi
hesabınla** okuyan bir "userbot" (Telethon) kullanıyoruz. Bildirimi ise ayrı bir
BotFather botu sana özelden atıyor. İki parça:

- **Userbot (senin hesabın):** kanalı okur, sinyalleri ayıklar.
- **Bildirim botu (BotFather):** sana temiz formatlı bildirimi gönderir.

---

## Senden gerekenler (kurulumdan önce topla)

| # | Ne | Nereden |
|---|-----|---------|
| 1 | `TG_API_ID` + `TG_API_HASH` | https://my.telegram.org → *API development tools* |
| 2 | Telefon numaran | Girişte kod (+varsa 2FA) sorulur, tek seferlik |
| 3 | Takip edilecek kanal/grup | `@kullanıcı_adı` veya davet linki (hesabın üye olmalı) |
| 4 | `BOT_TOKEN` | @BotFather → `/newbot` |
| 5 | `USER_CHAT_ID` | Bota `/start` deyince otomatik bulunur (aşağıda) |

---

## Kurulum (adım adım)

### 1) Dosyaları hazırla
```bash
cd telegram-signal-bot
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

### 2) `.env` dosyasını doldur
`TG_API_ID`, `TG_API_HASH`, `TARGET_CHATS`, `BOT_TOKEN` alanlarını gir.
`TG_SESSION` ve `USER_CHAT_ID` şimdilik boş kalsın.

### 3) Oturumu üret (tek sefer, lokalde)
```bash
python login.py
```
Telefon + kod (+2FA) girersin; ekrana `TG_SESSION=...` basılır.
Bu değeri `.env` içindeki `TG_SESSION=` satırına yapıştır.

### 4) chat_id'ni öğren
Botu çalıştır:
```bash
python main.py
```
Telegram'da az önce açtığın **bildirim botuna** `/start` yaz. Terminalde
`👉 Bulunan chat_id: 123456789` göreceksin ve bot sana "Bağlandık!" yazacak.
Bu numarayı `.env` içindeki `USER_CHAT_ID=` satırına yaz (kalıcı olması için).

### 5) Çalıştır
```bash
python main.py
```
Artık kanalda bir sinyal geçtiğinde bildirim botundan özelden mesaj gelecek.

---

## Testler (Telegram gerektirmez)
Filtre mantığını doğrulamak için:
```bash
python test_filter.py
```
Gerçek örnek mesajlarda 7/7 testin geçmesi beklenir.

---

## Sinyal nasıl ayıklanıyor?
`signal_filter.py` kural tabanlıdır:
1. Mesajda bir **coin ticker'ı** olmalı (`SLXUSDT`, `ALLOUSDT`, `$BTC`…). Yoksa ele.
2. Bir **yön/aksiyon kelimesi** olmalı (`long, short, giriş, hedef, operasyon,
   roket, iğne`…). Grafik + ticker de zayıf sinyal sayılır.
3. Kanal + grup aynı içeriği forward'larsa **tekrar bildirim gitmez** (dedup).

Kelime/ticker listelerini `config.py` içinden istediğin gibi düzenleyebilirsin.
Fazla bildirim gelirse `.env`'de `REQUIRE_KEYWORD=true` (varsayılan) kalsın; daha
az/gevşek istersen `false` yap.

---

## Bulut sunucuda 7/24 çalıştırma

Userbot sürekli açık olmalı (kapanırsa o aradaki sinyalleri kaçırır).

### Docker ile (VPS)
```bash
docker build -t okan-signal-bot .
docker run -d --restart=always --name okan-signal-bot \
  -e TG_API_ID=... -e TG_API_HASH=... -e TG_SESSION=... \
  -e TARGET_CHATS=@okankeklik -e BOT_TOKEN=... -e USER_CHAT_ID=... \
  okan-signal-bot
```

### Railway / Fly.io
- Repoyu bağla, **environment variables** olarak `.env`'deki tüm anahtarları gir
  (`.env` dosyasını **yükleme**; değerleri panelden gir).
- Start command: `python main.py`.
- `TG_SESSION`'ı lokalde `login.py` ile üretip panele yapıştır (sunucuda
  interaktif giriş yapılamaz).

---

## Güvenlik notları
- `TG_SESSION` hesabına **tam erişim** sağlar. `.env` dosyasını asla commit'leme
  (zaten `.gitignore`'da) ve kimseyle paylaşma.
- Bu bot sadece **okur** ve sana DM atar; kanala mesaj yazmaz. Kendi hesabınla
  otomasyon yaygındır; yine de spam/agresif kullanım yapma.
