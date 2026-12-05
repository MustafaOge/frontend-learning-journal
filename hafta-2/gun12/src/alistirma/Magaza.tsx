// Mağaza (Gün 11'deki çözümün).
//
// Bugün bu dosyaya dokunmana gerek yok. useUrunler'in içi değişecek, dışı
// (aldığı ve döndürdüğü) aynı kalacak. Magaza farkı hiç anlamamalı.
// Bugünün görevleri: README.md

import { useState } from "react";
import ProductList from "./ProductList";
import SearchBar from "./SearchBar";
import Cart from "./Cart";
import { useBelgeBasligi } from "./useBelgeBasligi";
import { useUrunler } from "./useUrunler";
import { useDebounce } from "./useDebounce";
import { useSepet } from "./useSepet";
import Sayfalama from "./Sayfalama";

const SAYFA_BOYUTU = 3;

export default function Magaza() {
  const [arama, setArama] = useState("");
  const [sayfa, setSayfa] = useState(1);
  const gecikmeliArama = useDebounce(arama, 300);

  const { sepet, sepettenCikar, sepeteUrunEkle } = useSepet();

  const { urunler, toplamSayfa, yukleniyor, hata, tekrarDene } =
    useUrunler({ sayfa, boyut: SAYFA_BOYUTU, arama: gecikmeliArama });

  const toplamAdet = sepet.reduce((toplam, urun) => toplam + urun.adet, 0);
  useBelgeBasligi(toplamAdet > 0 ? `Mağaza (${toplamAdet})` : "Mağaza");

  function aramaDegisti(yeni: string) { setArama(yeni); setSayfa(1); }




  return (
    <>
      <Cart sepet={sepet} onCikar={sepettenCikar} />
      <SearchBar arama={arama} onAramaDegis={aramaDegisti} />

      {yukleniyor && <p className="yukleniyor">Ürünler yükleniyor...</p>}

      {!yukleniyor && hata && (
        <div className="hata-kutusu">
          <p>Ürünler yüklenemedi: {hata}</p>
          <button onClick={tekrarDene}>Tekrar dene</button>
        </div>
      )}

      {!yukleniyor && !hata && (
        <ProductList urunler={urunler} onSepeteEkle={sepeteUrunEkle} sepettekiUrunler={sepet} />



      )}
      {!hata && <Sayfalama sayfa={sayfa} toplamSayfa={toplamSayfa} onSayfaDegis={setSayfa} />}
    </>
  );
}
