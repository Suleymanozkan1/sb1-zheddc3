"""Tek seferlik oturum üretici.

Bunu LOKALDE (kendi bilgisayarında) bir kez çalıştır:
    python login.py

Telefon numaranı, gelen kodu ve (varsa) 2FA şifreni sorar; sonra ekrana
uzun bir "TG_SESSION" değeri basar. Bu değeri .env dosyandaki
TG_SESSION= satırına yapıştır. Sunucuda artık interaktif giriş gerekmez.
"""
from telethon.sync import TelegramClient
from telethon.sessions import StringSession

import config


def main():
    if not config.API_ID or not config.API_HASH:
        raise SystemExit("Önce .env içine TG_API_ID ve TG_API_HASH gir (my.telegram.org).")

    print("Telegram'a giriş yapılıyor... Telefon numaranı +90... formatında gir.\n")
    with TelegramClient(StringSession(), config.API_ID, config.API_HASH) as client:
        session_str = client.session.save()
        me = client.get_me()
        print("\n✅ Giriş başarılı! Hesap:", me.username or me.first_name)
        print("\nAşağıdaki değeri .env dosyandaki TG_SESSION= satırına yapıştır:\n")
        print("TG_SESSION=" + session_str)
        print("\n⚠️  Bu değer hesabına tam erişim sağlar; kimseyle paylaşma!")


if __name__ == "__main__":
    main()
