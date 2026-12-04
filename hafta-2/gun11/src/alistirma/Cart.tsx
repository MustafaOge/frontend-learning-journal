// GÖREV 3: urunler prop'u gidiyor, ad ve fiyat artık kalemin içinde
// (adımlar Magaza.tsx'te).

import type { SepetKalemi } from "./sepet";

export interface CartProps {
  sepet: SepetKalemi[];
  onCikar: (urunId: number) => void;
}


export default function Cart({ sepet, onCikar }: CartProps) {


  const toplamAdet = sepet.reduce((toplam, kalem) => toplam + kalem.adet, 0);
  const toplamFiyat = sepet.reduce((toplam, kalem) => {
    return kalem ? toplam + kalem.fiyat * kalem.adet : toplam;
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
              if (!kalem) return null;

              const araToplam = kalem.fiyat * kalem.adet;
              return (
                <li key={kalem.urunId}>
                  {kalem.ad} x{kalem.adet} = {araToplam.toLocaleString("tr-TR")} ₺
                  <button onClick={() => { onCikar(kalem.urunId) }}>-</button>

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
