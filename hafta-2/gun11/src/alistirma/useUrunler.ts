// GÖREV 2 (~35 dk): useUrunler sayfa ve arama alsın
//
// Dün bu hook'u yazdın, ürünleri yüklüyor. Bugün dışarıdan bir sorgu alacak
// (hangi sayfa, kaç ürün, ne aranıyor) ve sorgu değişince yeniden yükleyecek.
// Adımlar sırayla, her adımdan sonra `npm run build` çalıştırabilirsin.
//
//   1. Import: urunleriGetir yerine urunSayfasiGetir, ayrıca
//      `import type { UrunSayfasi, UrunSorgusu } from "./urunApi";`
//
//   2. UrunlerSonucu'na iki alan ekle:  toplamSayi: number;  toplamSayfa: number;
//
//   3. Fonksiyonun imzası:  export function useUrunler(sorgu: UrunSorgusu): UrunlerSonucu
//      İlk satırına:        const { sayfa, boyut, arama } = sorgu;
//
//   4. urunListesi state'ini şununla değiştir (artık tek liste değil, bir sayfa geliyor):
//        const [sonuc, setSonuc] = useState<UrunSayfasi>({ urunler: [], toplamSayi: 0, toplamSayfa: 0 });
//
//   5. Effect'in içinde:
//        const gelen = await urunSayfasiGetir({ sayfa, boyut, arama }, controller.signal);
//        setSonuc(gelen);
//      Dependency array:  [denemeNo, sayfa, boyut, arama]
//
//   6. return: urunler → sonuc.urunler, ayrıca toplamSayi ve toplamSayfa'yı da döndür.
//
//   Sonra Magaza.tsx'teki GÖREV 2 adımlarına geç.
//
//   Soru: Dependency array'e neden [denemeNo, sorgu] yazmadık da sorgu'yu üç
//   parçaya ayırdık? (İpucu: Magaza her render'da useUrunler({ ... }) ile YENİ
//   bir nesne oluşturuyor. Gün 2: iki nesne ne zaman === olur?)
//   Cevap:

import { useEffect, useState } from "react";
import type { Urun } from "./urunler";
import { urunSayfasiGetir } from "./urunApi";
import type { UrunSayfasi, UrunSorgusu } from "./urunApi";
export interface UrunlerSonucu {
  urunler: Urun[];
  yukleniyor: boolean;
  hata: string | null;
  tekrarDene: () => void;
  toplamSayi: number;
  toplamSayfa: number;
}






export function useUrunler(sorgu: UrunSorgusu): UrunlerSonucu {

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
