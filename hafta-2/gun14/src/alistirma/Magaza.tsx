// Mağaza (Gün 11-12'deki çözümün).
//
// Gün 14: bugün bu dosyanın JSX'i değişebilir (düzen için sarmalayıcı bir
// div gibi). Mantığı (state, hook'lar) değişmeyecek. Görev: README.md, blok 2.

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
  const [sepetAcik, setSepetAcik] = useState(false); // Gün 14: header'daki sepet paneli açık mı
  const gecikmeliArama = useDebounce(arama, 300);

  const { sepet, sepettenCikar, sepeteUrunEkle } = useSepet();

  const { urunler, toplamSayfa, yukleniyor, hata, tekrarDene } =
    useUrunler({ sayfa, boyut: SAYFA_BOYUTU, arama: gecikmeliArama });

  const toplamAdet = sepet.reduce((toplam, urun) => toplam + urun.adet, 0);
  useBelgeBasligi(toplamAdet > 0 ? `Mağaza (${toplamAdet})` : "Mağaza");

  function aramaDegisti(yeni: string) { setArama(yeni); setSayfa(1); }




  return (
    <div className="magaza">
      {/* Gün 14, tarif 1-2: üstte yüzen header, sepet sağda. İkona basınca sepet açılır. */}
      <header className="magaza-header">
        <strong>Mağaza</strong>
        <div className="sepet-alani">
          <button className="sepet-butonu" aria-label="Sepet" onClick={() => setSepetAcik(!sepetAcik)}>
            🛒
            {toplamAdet > 0 && <span className="sepet-rozet">{toplamAdet}</span>}
          </button>
          {sepetAcik && (
            <div className="sepet-panel">
              <Cart sepet={sepet} onCikar={sepettenCikar} />
            </div>
          )}
        </div>
      </header>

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
    </div>
  );
}
