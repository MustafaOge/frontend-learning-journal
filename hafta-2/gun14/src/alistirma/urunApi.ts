// Ürün API'si (Gün 11'deki çözümün).
//
// Backend'in DTO'larını burada tanımlıyoruz ve Urun'a burada çeviriyoruz.
// Component'ler backend'in alan isimlerini (name, price...) hiç görmüyor.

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
  const params = new URLSearchParams({
    PageNumber: String(sorgu.sayfa),
    PageSize: String(sorgu.boyut),
  });

  if (sorgu.arama.trim() !== "") {
    params.set("SearchName", sorgu.arama.trim());
  }

  const res = await fetch(`/api/Product/GetAllProducts?${params}`, { signal });


  if (!res.ok) {
    throw new Error(`Sunucu ${res.status} döndü`);
  }

  const sayfa: PagedResult<ProductDto> = await res.json();

  return { urunler: dtosToUrunler(sayfa.items), toplamSayi: sayfa.totalCount, toplamSayfa: sayfa.totalPages };

}
