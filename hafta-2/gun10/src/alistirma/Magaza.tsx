// Gün 10: Magaza'yı custom hook'larla sadeleştirme
//
// Bu dosya Gün 9'daki çözümün. Bugün içindeki mantığı hook'lara taşıyacağız.
// Ekranda hiçbir şey değişmeyecek, sadece kod düzenlenecek (refactoring).
//
// =====================================================================
//  Dünün geri bildirimi
// =====================================================================
//
//  GÖREV 1, 2, 3: Üçü de doğru çalışıyor. İki şey özellikle iyi:
//    - finally'deki `if (!controller.signal.aborted)` kontrolü. Çoğu kişi bunu
//      unutur ve iptal edilen istek yükleniyor'u yanlış zamanda false yapar.
//    - DTO çevirisi tek yerde (urunApi.ts). Component'ler backend'i bilmiyor.
//
//  "Neden backend'in isimlerini doğrudan kullanmıyoruz?" sorusuna "isimler
//  uyumsuz" yazmışsın. Doğru ama asıl sebep şu: backend yarın `name`'i
//  `productName` yaparsa sadece urunApi.ts değişir, 5 component'e dokunmazsın.
//  C#'ta repository / service katmanının sana kazandırdığı şeyin aynısı.
//
//  Boş kalan iki sorunun cevapları:
//
//    "Tekrar dene"ye basınca sepet silinir mi?
//      Silinmez. Buton sadece denemeNo'yu değiştiriyor. Sepet Magaza'nın state'i
//      ve Magaza ekrandan kalkmadığı (unmount olmadığı) için state yerinde duruyor.
//
//    Bu effect'te yarış durumu olabilir mi?
//      Dependency sadece [denemeNo], o da sadece butonla değişiyor. Butona çok
//      hızlı iki kez basarsan iki istek gider. Ama ilk istek cleanup'ta abort
//      edildiği için eski cevap ekrana yazılamaz. Yani AbortController bunu önlüyor.
//
//  Debounce bonusu yapılmadı, sorun değil: bugün GÖREV 3 o.
//  (Gün 8'deki Kampanya görevini plandan çıkardık. Cleanup pratiğini bugün
//  useDebounce'ta yapıyorsun.)
//
// =====================================================================
//  Görevler (önce dersler/01 ve 02'yi oku)
// =====================================================================
//
// GÖREV 1 (ısınma, ~10 dk): Sekme başlığı hook'u
//   1. useBelgeBasligi.ts'teki effect'e tek satırı yaz.
//   2. Aşağıda document.title olan useEffect'i sil.
//   3. Yerine şunu yaz (silinen effect'in içindeki hesap dışarı çıkıyor):
//        const toplamAdet = sepet.reduce((toplam, kalem) => toplam + kalem.adet, 0);
//        useBelgeBasligi(toplamAdet > 0 ? `Mağaza (${toplamAdet})` : "Mağaza");
//   4. Dene: sepete ürün ekle, sekme başlığı değişiyor mu?
// sepete ürün ekleyice değişmedi
//
// GÖREV 2 (~35 dk): useUrunler
//   1. Aşağıdan şunları KES ve useUrunler.ts'teki fonksiyonun içine YAPIŞTIR:
//        - 4 useState: urunListesi, yukleniyor, hata, denemeNo
//        - ürünleri yükleyen useEffect (AbortController olan)
//   2. useUrunler.ts'te:
//        - "Geçici" return satırını sil.
//        - Import'ları ekle: useEffect, useState (react) ve urunleriGetir (./urunApi)
//        - En alta bir fonksiyon:  function tekrarDene() { setDenemeNo((n) => n + 1); }
//        - Ve döndür:  return { urunler: urunListesi, yukleniyor, hata, tekrarDene };
//   3. Magaza'da, sepet state'inin altına:
//        const { urunler, yukleniyor, hata, tekrarDene } = useUrunler();
//   4. `npm run build` çalıştır. TypeScript eksik kalan yerleri gösterecek:
//        - urunListesi → urunler
//        - "Tekrar dene" butonu: onClick={tekrarDene}
//        - kullanılmayan import'lar (useEffect, urunleriGetir) → sil
//   5. Dene: ürünler geliyor mu? Backend'i durdur, sayfayı yenile: hata çıkıyor mu?
//      Backend'i aç, "Tekrar dene": ürünler geldi mi? (Dünkü testin aynısı.)
//  evet ürünler geliyor  tekrar denediğimde ürünler yükleniyorda kaldı hata gelmedi
// 
//   Soru: Magaza'da useUrunler()'ı iki kez çağırsaydık kaç istek giderdi?
//   İki çağrı aynı listeyi mi paylaşırdı? (İpucu: 01, ADIM 1.)
//   Cevap: iki kez istek giderdi iki çağrı aynı isteği paylaşmaz her istekte yeni bir state oluşurdu
//
// GÖREV 3 (~20 dk): Aramaya debounce
//   1. useDebounce.ts'e hook'u yaz (02'den).
//   2. Magaza'da, arama state'inin altına:
//        const gecikmeliArama = useDebounce(arama, 300);
//   3. `aranan` hesabında arama yerine gecikmeliArama kullan.
//   4. Dene: hızlı yaz. Liste her tuşta değil, yazmayı bırakınca değişiyor mu?
// evet hemen aramayı filtrelemek yerinde debounce sayesinde yazmayı bitirince filtreliyor.
//
//   Not: 8 üründe bunun faydası yok, hatta liste biraz geç güncelleniyor.
//   Yarın arama backend'e gidecek, asıl faydası orada. Bugün hook hazır olsun.
//
//   Soru: SearchBar'a arama={arama} veriyoruz. arama={gecikmeliArama} verseydik
//   ne olurdu? (Dene, sonra geri al.)
//   Cevap:
//   her değer aldığında aranan sıfırlanacağı için hızlıca yazınca son değer sadece arama barında gözükürdü.
// Bitince Magaza'nın üst kısmı kabaca şöyle görünmeli:
//
//   const [arama, setArama] = useState("");
//   const gecikmeliArama = useDebounce(arama, 300);
//   const [sepet, setSepet] = useState<SepetKalemi[]>([]);
//   const { urunler, yukleniyor, hata, tekrarDene } = useUrunler();
//   const toplamAdet = ...;
//   useBelgeBasligi(...);
//   function sepeteUrunEkle ... (değişmedi)
//   function sepettenCikar ... (değişmedi)
//
// Bonus (isteğe bağlı): useSepet
//   sepet state'ini, sepeteUrunEkle ve sepettenCikar'ı useSepet.ts adında yeni
//   bir dosyaya taşı. Döndürsün: { sepet, sepeteUrunEkle, sepettenCikar }.
//   GÖREV 2'nin aynısı. Gün 17'de sepeti tüm sayfalara açarken işimize yarayacak.

import { useState } from "react";
import ProductList from "./ProductList";
import SearchBar from "./SearchBar";
import Cart from "./Cart";
import { useBelgeBasligi } from "./useBelgeBasligi";
import { useUrunler } from "./useUrunler";
import { useDebounce } from "./useDebounce";
import { useSepet } from "./useSepet";

export default function Magaza() {
  const [arama, setArama] = useState("");
  const gecikmeliArama = useDebounce(arama, 300);

  const { sepet, sepettenCikar, sepeteUrunEkle } = useSepet();

  const { urunler, yukleniyor, hata, tekrarDene } = useUrunler();

  const toplamAdet = sepet.reduce((toplam, urun) => toplam + urun.adet, 0);
  useBelgeBasligi(toplamAdet > 0 ? `Mağaza (${toplamAdet})` : "Mağaza");



  // Hesaplanan değerler (state değil)
  const aranan = gecikmeliArama.trim().toLocaleLowerCase("tr-TR");
  const bulunanlar = urunler.filter((u) => u.ad.toLocaleLowerCase("tr-TR").includes(aranan));

  return (
    <>
      <Cart sepet={sepet} onCikar={sepettenCikar} urunler={urunler} />
      <SearchBar arama={arama} onAramaDegis={setArama} />

      {yukleniyor && <p className="yukleniyor">Ürünler yükleniyor...</p>}

      {!yukleniyor && hata && (
        <div className="hata-kutusu">
          <p>Ürünler yüklenemedi: {hata}</p>
          <button onClick={tekrarDene}>Tekrar dene</button>
        </div>
      )}

      {!yukleniyor && !hata && (
        <ProductList urunler={bulunanlar} onSepeteEkle={sepeteUrunEkle} sepettekiUrunler={sepet} />
      )}
    </>
  );
}
