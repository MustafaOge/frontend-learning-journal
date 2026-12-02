// Gün 8'deki çözümün. Bugün bu dosyada görev yok.
//
// Ürünleri prop olarak alıyor (dünkü GÖREV 3). GÖREV 1'de ürünler backend'den
// gelmeye başlayınca burada hiçbir şey değiştirmen gerekmeyecek. Neden?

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
