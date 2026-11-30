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
import { urunler } from "./urunler";

export interface CartProps {
  sepet: SepetKalemi[];
  onCikar: (urunId: number) => void;
}


export default function Cart({ sepet, onCikar }: CartProps) {


  const toplamAdet = sepet.reduce((toplam, kalem) => toplam + kalem.adet, 0);
  const toplamFiyat = sepet.reduce((toplam, kalem) => {
    const urun = urunler.find((u) => u.id === kalem.urunId);
    return urun ? toplam + urun.fiyat * kalem.adet : toplam;
  }, 0);

  return (
    <div className="sepet">
      <strong>Sepet</strong>
      {sepet.length === 0 ? (
        <p>Sepetin boş.</p>
      ) : (
        <>
          <ul>
            {sepet.map((kalem) => {
              const urun = urunler.find((u) => u.id === kalem.urunId);
              if (!urun) return null;

              const araToplam = urun.fiyat * kalem.adet;
              return (
                <li key={kalem.urunId}>
                  {urun.ad} x{kalem.adet} = {araToplam.toLocaleString("tr-TR")} ₺
                  <button onClick={() => { onCikar(urun.id) }}>-</button>

                </li>
              );
            })}
          </ul>
          <p>
            Toplam: {toplamAdet} ürün, {toplamFiyat.toLocaleString("tr-TR")} ₺
          </p>

        </>
      )}
    </div>
  )
}
