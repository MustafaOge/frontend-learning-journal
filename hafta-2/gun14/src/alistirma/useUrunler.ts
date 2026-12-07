// Ürün yükleme hook'u: TanStack Query ile (Gün 12, TARIF.md'ye göre AI yazdı).
// Elle yazılmış hâli karşılaştırma için: src/dersler/useUrunlerElle.ts
//
// Dışarıdan görünüşü aynı (tarif madde 1): aynı sorguyu alıyor, aynı alanları
// döndürüyor. Magaza.tsx değişmedi.

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { Urun } from "./urunler";
import { urunSayfasiGetir } from "./urunApi";
import type { UrunSorgusu } from "./urunApi";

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

  const q = useQuery({
    // Tarif 2: sayfa, boyut ya da arama değişince yeni istek gitsin.
    queryKey: ["urunler", sayfa, boyut, arama],

    // Tarif 3: veriyi urunSayfasiGetir getiriyor, iptal için signal'i TanStack veriyor.
    queryFn: ({ signal }) => urunSayfasiGetir({ sayfa, boyut, arama }, signal),

    // Tarif 4: sayfa değişirken yeni veri gelene kadar eski liste ekranda kalsın.
    placeholderData: keepPreviousData,

    // Tarif 5: hata olursa 3 kez daha denesin (ilk istek + 3 tekrar = 4 istek).
    // Bu zaten varsayılan değer, tarifte geçtiği için açıkça yazıldı.
    retry: 3,
  });

  // "Tekrar dene"ye basınca: hata hâlâ duruyor (TanStack yeni sonuç gelene kadar
  // eski hatayı tutuyor) ama istek gidiyor. Bu arada "yükleniyor" gösterelim,
  // hata kutusu kalmasın.
  const tekrarDeneniyor = q.isError && q.isFetching;

  return {
    urunler: q.data?.urunler ?? [],
    toplamSayi: q.data?.toplamSayi ?? 0,
    toplamSayfa: q.data?.toplamSayfa ?? 0,
    yukleniyor: q.isPending || tekrarDeneniyor,
    hata: q.isError && !tekrarDeneniyor ? q.error.message : null,
    tekrarDene: () => {
      q.refetch();
    },
  };
}
