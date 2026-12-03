// GÖREV 2: Ürün yükleme mantığı tek bir hook'ta (~35 dk)
//
// Şu an Magaza'da: 4 state (urunListesi, yukleniyor, hata, denemeNo) + 1 effect.
// Bunların hepsi tek bir işe ait: "ürünleri yükle". Buraya taşıyacağız.
// Adımlar Magaza.tsx'te, GÖREV 2'de.
//
// Hook'un ne döndüreceği aşağıda hazır (UrunlerSonucu). Magaza sadece bunları
// görecek. denemeNo'yu ve setter'ları görmeyecek, onlar hook'un iç detayı.
// (C#'ta private alanlar + public metotlar gibi.)

import { useEffect, useState } from "react";
import type { Urun } from "./urunler";
import { urunleriGetir } from "./urunApi";

export interface UrunlerSonucu {
  urunler: Urun[];
  yukleniyor: boolean;
  hata: string | null;
  tekrarDene: () => void;
}






export function useUrunler(): UrunlerSonucu {

  const [urunListesi, setUrunListesi] = useState<Urun[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState<string | null>(null);
  const [denemeNo, setDenemeNo] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function yukle() {
      setYukleniyor(true);
      setHata(null);
      try {
        const gelen = await urunleriGetir(controller.signal);
        setUrunListesi(gelen);
      } catch (e) {
        if (controller.signal.aborted) return; // iptal bir hata değil, gösterme
        setHata(e instanceof Error ? e.message : "Bilinmeyen hata");
      } finally {
        if (!controller.signal.aborted) setYukleniyor(false);
      }
    }

    yukle();

    return () => controller.abort();
  }, [denemeNo]);

  return { urunler: urunListesi, yukleniyor, hata: hata, tekrarDene: () => { setDenemeNo((n) => n + 1); } };
}
