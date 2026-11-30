// Gün 7: Magaza'yı parçalara bölmek
//
// Bu dosya Gün 5'teki çözümün. Çalışıyor, ama her şey tek bir component'in
// içinde: arama kutusu, ürün listesi ve sepet. Bugün bunu parçalara ayırıyoruz.
//
// Sıra:
//   GÖREV 1 → SearchBar.tsx
//   GÖREV 2 → Cart.tsx
//   GÖREV 3 → aşağıda (sepetten çıkarma)
//
// Her görevden sonra ekranda dene: Uygulama AYNI şekilde çalışmalı.
// Bölmek davranışı değiştirmez, sadece kodu düzenler.
//
// State'ler (arama, sepet) Magaza'da KALIYOR. Neden? Görevlerdeki sorular bunu soruyor.

import { useState } from "react";
import ProductList from "./ProductList";
import { urunler, type Urun } from "./urunler";
import type { SepetKalemi } from "./sepet";

// GÖREV 3: Sepetten çıkarma
//   1. Cart'taki her kalemin yanına bir "−" butonu ekle.
//   2. Cart'ın interface'ine onCikar adında bir prop ekle.
//      Tipi: bir urunId (number) alan, bir şey döndürmeyen fonksiyon.
//   3. Burada, Magaza'da, sepettenCikar(urunId) fonksiyonunu yaz:
//        - Kalemin adedi 1'den fazlaysa: adet 1 azalsın
//        - Adet 1 ise: kalem sepetten tamamen çıksın
//      İpucu: sepeteUrunEkle'deki map'in aynısı, + yerine −.
//      Sonra adedi 0 olan kalemleri filter ile at.
//   4. Fonksiyonu Cart'a onCikar olarak ver.
//
// Opsiyonel: Stok sınırı. Sepetteki adet stoğa ulaştıysa o ürünün
// "Sepete ekle" butonu disabled olsun.

export default function Magaza() {
  const [arama, setArama] = useState("");
  const [sepet, setSepet] = useState<SepetKalemi[]>([]);

  function sepeteUrunEkle(urun: Urun) {
    setSepet((oncekiSepet) => {
      const mevcutKalem = oncekiSepet.find((kalem) => kalem.urunId === urun.id);

      if (mevcutKalem) {
        return oncekiSepet.map((kalem) =>
          kalem.urunId === urun.id ? { ...kalem, adet: kalem.adet + 1 } : kalem
        );
      }
      return [...oncekiSepet, { urunId: urun.id, adet: 1 }];
    });
  }

  // Hesaplanan değerler (state değil)
  const aranan = arama.trim().toLocaleLowerCase("tr-TR");
  const bulunanlar = urunler.filter((u) => u.ad.toLocaleLowerCase("tr-TR").includes(aranan));

  const toplamAdet = sepet.reduce((toplam, kalem) => toplam + kalem.adet, 0);
  const toplamFiyat = sepet.reduce((toplam, kalem) => {
    const urun = urunler.find((u) => u.id === kalem.urunId);
    return urun ? toplam + urun.fiyat * kalem.adet : toplam;
  }, 0);

  return (
    <>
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

      <input
        type="search"
        className="arama-kutusu"
        placeholder="Ürün ara..."
        value={arama}
        onChange={(e) => setArama(e.target.value)}
      />

      <ProductList urunler={bulunanlar} onSepeteEkle={sepeteUrunEkle} />
    </>
  );
}
