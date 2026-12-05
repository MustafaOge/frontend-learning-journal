// HATA AVI 1 (~10 dk)
//
// Bir AI'ya "useUrunler'i TanStack Query ile yaz" dendi, bu çıktı.
// Derleniyor, lint'ten geçiyor, sayfalar çalışıyor. Ama bir şey bozuk.
// Kodu çalıştırmana gerek yok, okuyarak bul.

import { useQuery } from "@tanstack/react-query";
import { urunSayfasiGetir, type UrunSorgusu } from "../alistirma/urunApi";

export function useUrunlerHata1(sorgu: UrunSorgusu) {
  return useQuery({
    queryKey: ["urunler", sorgu.sayfa, sorgu.boyut],
    queryFn: ({ signal }) => urunSayfasiGetir(sorgu, signal),
  });
}

// 1) Kullanıcı ne yapınca hatayı görür? Ekranda ne görür?
// Cevap: kullanıcı bir arama yapınca eski verileri görür bir değişme olmaz
//
// 2) Neden? (İpucu: 01-TanStackQuery.tsx, bölüm 1. queryKey neye benziyordu?)
// Cevap: queryKey: sorgu.arama parametresi eklenmemiş
//
// 3) Düzeltme (tek satır):
// Cevap:     queryKey: ["urunler", sorgu.sayfa, sorgu.boyut, sorgu.arama],

