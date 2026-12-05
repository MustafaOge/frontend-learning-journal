// Gün 11'de elle yazdığın useUrunler, karşılaştırma için buraya kopyalandı.
// 01-TanStackQuery.tsx bölüm 6'daki tabloda satır satır eşleştiriliyor.

import { useEffect, useState } from "react";
import type { Urun } from "../alistirma/urunler";
import { urunSayfasiGetir } from "../alistirma/urunApi";
import type { UrunSayfasi, UrunSorgusu } from "../alistirma/urunApi";
export interface UrunlerSonucu {
  urunler: Urun[];
  yukleniyor: boolean;
  hata: string | null;
  tekrarDene: () => void;
  toplamSayi: number;
  toplamSayfa: number;
}






export function useUrunlerElle(sorgu: UrunSorgusu): UrunlerSonucu {

  const { sayfa, boyut, arama } = sorgu;

  const [sonuc, setSonuc] = useState<UrunSayfasi>({ urunler: [], toplamSayi: 0, toplamSayfa: 0 });
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState<string | null>(null);
  const [denemeNo, setDenemeNo] = useState(0);


  useEffect(() => {
    const controller = new AbortController();

    async function yukle() {
      setYukleniyor(true);
      setHata(null);
      try {
        const gelen = await urunSayfasiGetir({ sayfa, boyut, arama }, controller.signal);
        setSonuc(gelen);
      } catch (e) {
        if (controller.signal.aborted) return; // iptal bir hata değil, gösterme
        setHata(e instanceof Error ? e.message : "Bilinmeyen hata");
      } finally {
        if (!controller.signal.aborted) setYukleniyor(false);
      }
    }

    yukle();

    return () => controller.abort();
  }, [denemeNo, sayfa, boyut, arama]);

  return {
    urunler: sonuc.urunler,
    toplamSayi: sonuc.toplamSayi,
    toplamSayfa: sonuc.toplamSayfa,
    yukleniyor,
    hata,
    tekrarDene: () => { setDenemeNo((n) => n + 1); },
  };
}
