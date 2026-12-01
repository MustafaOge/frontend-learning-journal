// Mock ürün API'si. Bu dosyada görev yok, sadece oku.
//
// Gerçek bir backend gibi davranıyor: 1 saniye bekletip ürünleri döndürüyor.
// Yarın bu fonksiyonun içini gerçek fetch ile değiştireceğiz
// (OrderInventory → GET /api/products). Dışarıdan kullanımı AYNI kalacak:
// Magaza bu dosyanın içinde ne olduğunu bilmek zorunda değil.
//
// C# karşılığı: Task<List<ProductDto>> GetProductsAsync()

import { urunler, type Urun } from "./urunler";

const GECIKME_MS = 1000;

export function urunleriGetir(): Promise<Urun[]> {
  console.log("[mock API] GET /api/products");

  return new Promise((resolve) => {
    setTimeout(() => {
      // Kopyasını veriyoruz: Gerçek API de her istekte yeni nesneler döndürür.
      resolve(urunler.map((u) => ({ ...u })));
    }, GECIKME_MS);
  });
}
