// Gün 7'deki çözümün.
//
// GÖREV 3: Cart artık sabit diziyi import edemez
//
// Aşağıdaki `import { urunler } from "./urunler"` satırı ürün adını ve fiyatını
// sabit diziden buluyor. GÖREV 2'den sonra ürünler API'den geliyor ve
// Magaza'nın state'inde duruyor. Sabit diziyle API'deki veri farklı olabilir
// (fiyat değişti, ürün silindi...). Tek doğru kaynak Magaza'daki state.
//
// 1. CartProps'a urunler: Urun[] prop'unu ekle.
// 2. import { urunler } satırını sil. Hata kalmamalı.
// 3. Magaza'da <Cart urunler={...} /> ver.
//
// Soru: Neden Cart kendi useEffect'iyle ürünleri bir daha getirmiyor?
// Cevap: çünkü aynı veriyi mağaza kısmında bi kere çekmiştik bir daha çekmemize gerek yok

import type { SepetKalemi } from "./sepet";
import type { Urun } from "./urunler";

export interface CartProps {
  sepet: SepetKalemi[];
  onCikar: (urunId: number) => void;
  urunler: Urun[];
}


export default function Cart({ sepet, onCikar, urunler }: CartProps) {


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
