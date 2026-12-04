// Ekranın kullandığı ürün tipi (Gün 9'da backend'e göre güncellendi).
// Bugün bu dosyada görev yok.

export interface Urun {
  id: number;
  ad: string;
  fiyat: number;
  stok: number;
  sku: string;
}
