// Sepet kaleminin tipi. Ad ve fiyat sepete eklendiği anda kopyalanıyor
// (OrderItem.UnitPrice gibi), böylece sayfa değişince sepet bozulmuyor.

export interface SepetKalemi {
  urunId: number;
  adet: number;
  ad: string;
  fiyat: number;
}
