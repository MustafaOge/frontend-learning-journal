// Ürün API'si (Gün 9'daki çözümün). Bugün bu dosyada görev yok.
//
// Backend'in DTO'larını burada tanımlıyoruz ve Urun'a burada çeviriyoruz.
// Component'ler backend'in alan isimlerini (name, price...) hiç görmüyor.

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

