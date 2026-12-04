// Gün 11: Sayfalama ve backend'de arama
//
// Bu dosya Gün 10'daki çözümün. Bugün arama ve sayfalama backend'e geçiyor:
// tarayıcı artık tüm ürünleri değil, sadece ekrandaki sayfayı istiyor.
//
// =====================================================================
//  Dünün geri bildirimi
// =====================================================================
//
//  Dört hook da doğru, bonus useSepet dahil. Magaza 147 satırdan ~50 satıra
//  indi ve okununca ne yaptığı anlaşılıyor. Refactoring'in amacı tam bu.
//
//  GÖREV 1, "sepete ürün ekleyince değişmedi":
//    Koddaki hook doğru. Muhtemelen useBelgeBasligi'nin içi henüz boşken denedin.
//    Bugün tekrar bak: sepete ekleyince sekme "Mağaza (1)" olmalı.
//    Olmuyorsa bana yaz, birlikte bakalım.
//
//  GÖREV 2, "tekrar denediğimde yükleniyor'da kaldı, hata gelmedi":
//    Backend Ctrl+C ile kapatıldıysa Vite proxy'si 500 döner, hata kutusu çıkar.
//    "Yükleniyor"da takılıyorsa istek cevapsız bekliyor demektir: backend
//    kapanırken takıldıysa (ya da Ctrl+Z ile durdurulduysa) port açık kalır ama
//    cevap gelmez. fetch'in varsayılan bir timeout'u yok, sonsuza kadar bekler.
//    Bugün backend'i kapatırken F12 → Network'te isteğin durumuna bak:
//    "(pending)" mi, 500 mü? Timeout'u Gün 23'te (hata yönetimi) ekleyeceğiz.
//
//  GÖREV 3 sorusu (SearchBar'a gecikmeliArama verseydik?):
//    Cevabın yarım. Input controlled: ekranda ne yazacağını value belirler.
//    value={gecikmeliArama} olursa, yazarken 300 ms boyunca value eski kalır.
//    "m" yazdın → arama = "m" ama input hâlâ "" gösteriyor. Sonra "o" yazdın →
//    onChange "o" verir (input'taki "" + "o"), "m" kaybolur. Hızlı yazınca
//    harfler kaybolur. Kural: input'a her zaman ANINDA değişen değeri ver,
//    gecikmeli değeri sadece istek/filtre için kullan.
//
//  Küçük not: useSepet.ts'in ilk satırındaki yorum ("Gecikmeli değer ayrı bir
//  state") useDebounce'tan kopyalanmış kalmış. Silebilirsin.
//
// =====================================================================
//  Görevler (önce dersler/01 ve 02'yi oku)
// =====================================================================
//
// GÖREV 1 (~20 dk): urunApi.ts'te urunSayfasiGetir. Adımlar dosyanın başında.
//
// GÖREV 2 (~35 dk): Sayfalama
//   Önce useUrunler.ts'teki adımları yap, sonra buraya dön:
//   1. En üste (import'ların altına):  const SAYFA_BOYUTU = 3;
//      (8 ürün → 3 sayfa. Gerçekte 10-20 olur, burada sayfaları görmek için küçük.)
//   2. Arama state'inin altına:  const [sayfa, setSayfa] = useState(1);
//   3. useUrunler çağrısını değiştir:
//        const { urunler, toplamSayfa, yukleniyor, hata, tekrarDene } =
//          useUrunler({ sayfa, boyut: SAYFA_BOYUTU, arama: gecikmeliArama });
//   4. Arama artık backend'de. aranan ve bulunanlar satırlarını sil,
//      ProductList'e urunler={urunler} ver.
//   5. Arama değişince sayfa 1'e dönsün (dersler/02, bölüm 3):
//        function aramaDegisti(yeni: string) { setArama(yeni); setSayfa(1); }
//      SearchBar'a onAramaDegis={aramaDegisti} ver.
//   6. Sayfalama.tsx'teki iki TODO'yu yap. Sonra burada import et ve ProductList bloğunun
//      ALTINA (yukleniyor/hata koşullarının dışına):
//        {!hata && <Sayfalama sayfa={sayfa} toplamSayfa={toplamSayfa} onSayfaDegis={setSayfa} />}
//      Neden dışarıda? Yüklenirken butonlar kaybolup geri gelmesin, yerinde dursun.
//   7. Dene (F12 → Network açık):
//      - Sonraki / Önceki: her tıklamada bir istek, 3 ürün geliyor mu?
// evet 
//      - 3. sayfadayken "k" ara: sayfa 1'e döndü mü? URL'de SearchName=k var mı?
// evet döndü
//      - Hızlıca "monitör" yaz: kaç istek gitti? (Debounce burada işe yarıyor.)
// tek istek gitti
//
// GÖREV 3 (~20 dk): Sepet bozuldu, düzelt
//   1. Dene: 2. sayfada bir ürünü sepete ekle, sonra 1. sayfaya dön.
//      Sepette ne oldu?
// sepet temizlendi
//      Neden? Cart ürünün adını ve fiyatını `urunler`'de arıyor (find).
//      `urunler` artık sadece ekrandaki 3 ürün. Diğer sayfadaki ürün bulunamıyor.
//   2. Çözüm: sepete eklerken ad ve fiyatı da kaleme yaz, aramaya gerek kalmasın.
//      - sepet.ts: SepetKalemi'ne  ad: string;  fiyat: number;  ekle.
//      - `npm run build`: TypeScript useSepet.ts'te eksik alanı gösterecek.
//        Yeni kalemi { urunId: urun.id, ad: urun.ad, fiyat: urun.fiyat, adet: 1 } yap.
//      - Cart.tsx: urunler prop'unu sil. find'ları sil, kalem.ad ve kalem.fiyat kullan.
//      - Magaza'da Cart'a urunler vermeyi bırak.
//   3. Dene: 2. sayfadan ekle, 1. sayfaya dön. Sepet yerinde mi?
//
//   Soru: Ürünün fiyatını sepete kopyaladık. Backend'de fiyat sonradan değişirse
//   sepetteki fiyat değişmez. Bu iyi mi kötü mü? OrderInventory'de sipariş
//   satırı (OrderItem) fiyatı nasıl saklıyor?
//   Cevap: tabii ki değişmesi gerekir
//
// Bonus (isteğe bağlı): Sayfa değişirken liste kaybolup "Ürünler yükleniyor..."
//   yazısı çıkıyor, sayfa zıplıyor. Yüklenirken eski listeyi göstermeye devam et,
//   sadece soluklaştır. İpucu: ProductList'i !yukleniyor koşulundan çıkar, onu
//   <div style={{ opacity: yukleniyor ? 0.5 : 1 }}> içine al.
//   (Yarın TanStack Query bunu tek bir ayarla yapacak.)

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
