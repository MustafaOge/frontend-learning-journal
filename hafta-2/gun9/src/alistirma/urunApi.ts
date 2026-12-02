// Ürün API'si. Dün mock'tu, bugün gerçek backend'e bağlanıyor.
//
// GÖREV 1: Mock'u gerçek fetch ile değiştir
//
//   Backend'in endpoint'i:
//     GET /api/Product/GetAllProducts?PageSize=100
//
//   Döndürdüğü JSON (C# tarafı):
//     public record ProductDto(int Id, string name, string sku, decimal price, int StockQuantity);
//     public record PagedResult<T>(IReadOnlyList<T> Items, int TotalCount, int PageNumber, int PageSize)
//     {
//         public int TotalPages => ...;
//         public bool HasPreviousPage => ...;
//         public bool HasNextPage => ...;
//     }
//   (JSON'da isimler camelCase: Items → items, StockQuantity → stockQuantity)
//
//   1. Bu dosyada ProductDto ve PagedResult<T> interface'lerini yaz.
//      PagedResult'ta hepsini mi yazmalısın, kullandıklarını mı? Sen karar ver.
//      (Gün 3'teki DTO alıştırmasını hatırla.)
//
//   2. ProductDto ile bizim Urun tipimiz farklı:
//        ProductDto:  id, name, sku, price, stockQuantity
//        Urun:        id, ad, fiyat, kategori, stok, etiketler?
//      Backend'de kategori ve etiket YOK, ama sku VAR.
//      urunler.ts'te Urun tipini güncelle: kategori'yi çıkar, sku: string ekle.
//      etiketler opsiyonel, kalsın ya da çıksın, sen karar ver.
//      Sonra `npm run build`: TypeScript kırılan her yeri tek tek gösterecek.
//      (ProductCard'da kategori yerine SKU göster.)
//
//   3. ProductDto → Urun çeviren bir fonksiyon yaz:
//        function dtoToUrun(dto: ProductDto): Urun { ... }
//      C#'ta AutoMapper'ın yaptığı iş. Neden backend'in isimlerini (name, price)
//      doğrudan kullanmıyoruz da çeviriyoruz? (Cevabını yorum olarak yaz.)
// çünkü backend ile fe arasında değişken isimleri uyumsuzluğu var

//   4. urunleriGetir()'in içini değiştir:
//        - fetch ile isteği at
//        - res.ok değilse hata fırlat (02-YuklemeHataVeri.tsx'teki gibi)
//        - JSON'u PagedResult<ProductDto> olarak oku
//        - items'ı dtoToUrun ile Urun[]'a çevirip döndür
//      Dönüş tipi Promise<Urun[]> olarak KALSIN. Böylece Magaza'da hiçbir
//      şey değişmeden çalışmalı. Bu dosyanın varlık sebebi bu: Magaza veri
//      nereden geliyor bilmiyor (C#'taki repository / service katmanı gibi).
//
//   5. urunler.ts'teki sabit diziyi ve Kategori tipini sil. Artık veri backend'de.
//
// GÖREV 3: İptal desteği (önce Magaza'daki GÖREV 2'yi bitir)
//   urunleriGetir(signal?: AbortSignal) parametresi al ve fetch'e ver.
//   Kalanı Magaza.tsx'te.

import type { Urun } from "./urunler";

const url = "/api/Product/GetAllProducts?PageSize=100";


interface PagedResult<T> {
  items: T[];
  totalCount: number;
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

