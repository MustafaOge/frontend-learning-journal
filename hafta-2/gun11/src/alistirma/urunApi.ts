// Ürün API'si.
//
// Backend'in DTO'larını burada tanımlıyoruz ve Urun'a burada çeviriyoruz.
// Component'ler backend'in alan isimlerini (name, price...) hiç görmüyor.
//
// =====================================================================
//  GÖREV 1 (~20 dk): Sayfalı ve aramalı istek
// =====================================================================
//
// urunleriGetir hep ilk 100 ürünü istiyor. Yanına yeni bir fonksiyon yazacaksın:
// urunSayfasiGetir. Ne alacağı (UrunSorgusu) ve ne döndüreceği (UrunSayfasi)
// aşağıda hazır.
//
//   1. PagedResult'a totalPages alanını ekle (backend zaten gönderiyor, 01'deki
//      JSON'a bak).
//   2. En alttaki yorum satırına alınmış urunSayfasiGetir'i aç ve TODO'ları doldur.
//      URL'yi 01-QueryString.tsx'teki dogruUrl gibi kur (URLSearchParams).
//   3. `npm run build`: hata yoksa tamam. Henüz kimse çağırmıyor, GÖREV 2'de
//      useUrunler çağıracak.
//
// urunleriGetir'i ve url sabitini GÖREV 2 bitince sil (artık kimse kullanmayacak).
// `npm run lint` kullanılmayanları sana söyler.

import type { Urun } from "./urunler";

const url = "/api/Product/GetAllProducts?PageSize=100";

interface PagedResult<T> {
  items: T[];
  totalCount: number;
  totalPages: number;
}

interface ProductDto {
  id: number;
  name: string;
  sku: string;
  price: number; // C# decimal → JSON'da sayı → TS'te number
  stockQuantity: number;
}

function dtosToUrunler(dtos: ProductDto[]): Urun[] {
  return dtos.map((dto) => ({
    id: dto.id,
    ad: dto.name,
    sku: dto.sku,
    fiyat: dto.price,
    stok: dto.stockQuantity,
  }));
}

export async function urunleriGetir(signal?: AbortSignal): Promise<Urun[]> {
  const res = await fetch(url, { signal });

  if (!res.ok) {
    throw new Error(`Sunucu ${res.status} döndü`);
  }
  const sayfa: PagedResult<ProductDto> = await res.json();

  return dtosToUrunler(sayfa.items);
}

// ---------------------------------------------------------------------
//  GÖREV 1 burada başlıyor
// ---------------------------------------------------------------------

// Ekranın istediği: hangi sayfa, sayfada kaç ürün, ne aranıyor.
// İsimler Türkçe, backend'in isimleri (PageNumber...) sadece bu dosyada geçecek.
export interface UrunSorgusu {
  sayfa: number;
  boyut: number;
  arama: string;
}

// Ekranın aldığı: o sayfadaki ürünler + sayfalama için iki sayı.
export interface UrunSayfasi {
  urunler: Urun[];
  toplamSayi: number;
  toplamSayfa: number;
}

export async function urunSayfasiGetir(sorgu: UrunSorgusu, signal?: AbortSignal): Promise<UrunSayfasi> {
  // TODO 1: URLSearchParams ile PageNumber ve PageSize'ı koy (sorgu.sayfa, sorgu.boyut).
  //         Arama boş değilse SearchName'i de ekle.
  const params = new URLSearchParams({
    PageNumber: String(sorgu.sayfa),
    PageSize: String(sorgu.boyut),
  });

  if (sorgu.arama.trim() !== "") {
    params.set("SearchName", sorgu.arama.trim());
  }

  const res = await fetch(`/api/Product/GetAllProducts?${params}`, { signal });

  // TODO 2: res.ok değilse hata fırlat (urunleriGetir'deki gibi).

  if (!res.ok) {
    throw new Error(`Sunucu ${res.status} döndü`);
  }

  const sayfa: PagedResult<ProductDto> = await res.json();

  // TODO 3: UrunSayfasi döndür.
  //   urunler     → dtosToUrunler(sayfa.items)
  //   toplamSayi  → sayfa.totalCount
  //   toplamSayfa → sayfa.totalPages
  return { urunler: dtosToUrunler(sayfa.items), toplamSayi: sayfa.totalCount, toplamSayfa: sayfa.totalPages };

}
