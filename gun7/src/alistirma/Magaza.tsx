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
import SearchBar from "./SearchBar";
import Cart from "./Cart";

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

  function sepettenCikar(urunId: number) {
    setSepet((oncekiSepet) => {
      return oncekiSepet.map((kalem) =>
        kalem.urunId === urunId ? { ...kalem, adet: kalem.adet - 1 } : kalem
      ).filter((s) => s.adet > 0);
    });
  }


  // Hesaplanan değerler (state değil)
  const aranan = arama.trim().toLocaleLowerCase("tr-TR");
  const bulunanlar = urunler.filter((u) => u.ad.toLocaleLowerCase("tr-TR").includes(aranan));

  return (
    <>
      <Cart sepet={sepet} onCikar={sepettenCikar} />
      <SearchBar arama={arama} onAramaDegis={setArama} />
      <ProductList urunler={bulunanlar} onSepeteEkle={sepeteUrunEkle} sepettekiUrunler={sepet} />
    </>
  );
}
