"""signal_filter için hızlı testler.

Çalıştır:  python test_filter.py
Telegram bağlantısı GEREKTİRMEZ; sadece filtre mantığını doğrular.
Yukarıda kullanıcının paylaştığı 5 ekran görüntüsündeki gerçek metinleri kullanır.
"""
import signal_filter as sf

# (metin, has_photo, beklenen_sinyal_mi)  -- gerçek örneklerden
CASES = [
    # 1) SLX - net sinyal (grafik + long/short yorumu)
    ("Max 1-3 güne fişi çekilcek..\n11. Yeşil gündeyiz.\nYarın çıldırıp iğneyi doldurup "
     "salabilir :)\nBurdan long girmem. Gelirse short girerim. SLXUSDT", True, True),
    # 2) ALLO - net sinyal
    ("Çok temiz grafik bi iğneye bakar.\n0.56 da olabilir 0.70-90 da :) iğne ne olur "
     "bilemiyorum ama operasyon yapcaklar.\nÇok net ALLOUSDT", True, True),
    # 3) BSB - sinyal (roketlicek + gün sayımı)
    ("Bsb, önceki hamlesini yapacak gibi.\n9 gündür kırmızı.\nNet olarak 1 hafta ya "
     "roketlicek bu sefer çılgın olucak:)\nAz sabır 3-4 güne değerlendircez BSBUSDT", True, True),
    # 4) PLAY - grafikli, dip vurgusu
    ("Günaydın playciler :) PLAYUSDT dip yaptı", True, True),
    # 5) Sadece selam - SİNYAL DEĞİL
    ("Günaydın Okan Keklik Ailesi! ❤️ 🎯 Destekleriniz bizim için çok kıymetli. "
     "Hepinize teşekkür ederiz!", False, False),
    # 6) Sohbet, ticker yok - SİNYAL DEĞİL
    ("Acele etmeyin yahu ne bu? Sakin olun", False, False),
    # 7) Ticker var ama sadece fiyat sorgusu gibi, yön kelimesi yok, foto yok - SİNYAL DEĞİL
    ("BTCUSDT kaç oldu acaba", False, False),
]


def run():
    ok = 0
    for i, (text, photo, expected) in enumerate(CASES, 1):
        result, meta = sf.is_signal(text, photo)
        status = "✅" if result == expected else "❌"
        if result == expected:
            ok += 1
        print(f"{status} #{i} beklenen={expected} bulunan={result} "
              f"coin={meta.coins} yön={meta.direction or '-'} ({meta.reason})")
    print(f"\n{ok}/{len(CASES)} test geçti.")
    return ok == len(CASES)


if __name__ == "__main__":
    import sys
    sys.exit(0 if run() else 1)
