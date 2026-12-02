// Gün 2'den beri kullandığımız ürün tipi ve sabit veri.
//
// GÖREV 1'de (urunApi.ts):
//   - Urun tipi backend'e uyacak: kategori çıkacak, sku eklenecek.
//   - Sabit dizi ve Kategori tipi silinecek. Veri artık backend'de
//     (npm run urunleri-yukle ile aynı ürünleri oraya ekledik).

export interface Urun {
  id: number;
  ad: string;
  fiyat: number;
  stok: number;
  sku: string;
}