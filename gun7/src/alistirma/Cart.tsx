// GÖREV 2: Sepet component'i
//
// Magaza.tsx'teki <div className="sepet"> bloğu buraya taşınacak.
//
// 1. Aşağıya Cart component'ini yaz. Prop'lar hazır (interface).
//    Sepet bloğunu Magaza'dan kes, buraya yapıştır.
// 2. Magaza'da bloğun yerine <Cart ... /> koy.
// 3. toplamAdet ve toplamFiyat satırları nerede olmalı, Magaza'da mı Cart'ta mı?
//    Kural: Bir değeri SADECE bir component kullanıyorsa, hesap da orada yapılır.
//
// İhtiyacın olacak import'lar:
//   import { urunler } from "./urunler";        (ürünün adını ve fiyatını bulmak için)
//   import type { SepetKalemi } from "./sepet";
//
// GÖREV 3'te bu interface'e bir prop daha ekleyeceksin.

import type { SepetKalemi } from "./sepet";

export interface CartProps {
  sepet: SepetKalemi[];
}

// export default function Cart(...) { ... }
