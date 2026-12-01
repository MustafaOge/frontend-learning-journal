// 02 - Dependency array: effect NE ZAMAN çalışsın?
//
// 01'deki effect her render'dan sonra çalışıyordu. Çoğu zaman istediğimiz
// bu değil. Mesela ürünleri backend'den bir kez getirmek isteriz, her tuşa
// basışta değil. useEffect'in ikinci parametresi bunu ayarlar.

import { useEffect, useState } from "react";

// =====================================================================
//  ADIM 1: Üç yazım şekli
// =====================================================================

function UcEffect() {
  const [sayac, setSayac] = useState(0);
  const [isim, setIsim] = useState("");

  // A) Dependency array YOK → her render'dan sonra
  useEffect(() => {
    console.log("A) array yok: her render'dan sonra");
  });

  // B) Boş array → sadece ilk render'dan sonra (component mount olunca, yani ekrana ilk geldiğinde)
  useEffect(() => {
    console.log("B) []: sadece ilk render'dan sonra");
  }, []);

  // C) [sayac] → ilk render'dan sonra + sayac DEĞİŞTİĞİNDE
  useEffect(() => {
    console.log("C) [sayac]: sayac değişti →", sayac);
    // setSayac(sayac + 1);
  }, [sayac]);

  // D
  useEffect(() => {
    console.log("D) isim değişti → ", isim);
  }, [isim]);

  return (
    <div className="kutu">
      <div className="satir">
        <strong>Sayaç:</strong> {sayac}
        <button onClick={() => setSayac(sayac + 1)}>+1</button>
      </div>
      <div className="satir">
        <strong>İsim:</strong>
        <input type="text" value={isim} onChange={(e) => setIsim(e.target.value)} />
      </div>
      <p className="soluk">Önce +1'e bas, sonra isim kutusuna yaz. Konsolda hangi harfler çıkıyor?</p>
    </div>
  );
}

// Konsolda göreceğin:
//
//   Sayfa açılınca  → A, B, C  (üçü de ilk render'dan sonra çalışır)
//   +1'e basınca    → A, C     (sayac değişti)
//   İsme yazınca    → A        (sayac değişmedi, C çalışmaz)
//
// Özet tablo:
//
//   useEffect(fn)          → her render'dan sonra        (nadiren lazım)
//   useEffect(fn, [])      → bir kez, mount olunca       (sayfa açılınca veri getir)
//   useEffect(fn, [a, b])  → ilk sefer + a veya b değişince
//
// React bunu nasıl anlıyor? Her render'da dizideki değerleri bir önceki
// render'dakiyle karşılaştırıyor (Object.is ile, yani === gibi).
// Hepsi aynıysa effect'i atlıyor.

// =====================================================================
//  ADIM 2: Dizinin içine NE yazılır?
// =====================================================================
//
// Kural: Effect'in içinde kullandığın, component'e ait her değer
// (state, prop, onlardan hesaplanan değişken) diziye yazılır.
//
//   useEffect(() => {
//     document.title = `${isim} - ${sayac}`;
//   }, [isim, sayac]);     ✔ ikisini de kullanıyor, ikisi de dizide
//
//   useEffect(() => {
//     document.title = `${isim} - ${sayac}`;
//   }, [sayac]);           ✘ isim değişince başlık güncellenmez (eski isim kalır)
//
// "Ne zaman çalışsın" diye düşünüp diziyi seçme. Effect neyi kullanıyorsa
// dizi odur. Unutursan "npm run lint" uyarır (react/exhaustive-deps).

// =====================================================================
//  ADIM 3: Tuzak: effect içinde aynı state'i değiştirmek
// =====================================================================
//
//   useEffect(() => {
//     setSayac(sayac + 1);
//   }, [sayac]);
//
// Ne olur?
//   render → effect → setSayac → sayac değişti → render → effect → setSayac → ...
// Sonsuz döngü. Sayaç deli gibi artar, sekme kasılır.
//
// Effect'te state değiştirmek yasak değil (yarın API'den gelen veriyi
// setUrunler ile yazacağız). Ama "effect, kendi dependency'sini değiştiriyor mu?"
// sorusunu her seferinde kendine sor.

// =====================================================================
//  ADIM 4: Pratik örnek: localStorage'a kaydetme
// =====================================================================

function KaliciNot() {
  // useState'e fonksiyon verirsen sadece İLK render'da çalışır.
  // localStorage'ı her render'da okumamak için.
  const [not, setNot] = useState(() => localStorage.getItem("gun8-not") ?? "");

  useEffect(() => {
    localStorage.setItem("gun8-not", not);
  });

  return (
    <div className="kutu">
      <strong>Not:</strong>{" "}
      <input type="text" value={not} onChange={(e) => setNot(e.target.value)} />
      <p className="soluk">Bir şey yaz ve sayfayı yenile (F5). Not kayboldu mu?</p>
    </div>
  );
}

export default function DependencyArray() {
  return (
    <>
      <h2>02 - Dependency array</h2>
      <UcEffect />
      <KaliciNot />
    </>
  );
}

// ---------------------------------------------------------------------
//  KENDİN DENE:
//  1) UcEffect'e bir D effect'i ekle: sadece isim değişince
//     "D) isim değişti → ..." yazsın. Sayfa açılınca D de çalışıyor mu? - evet
//  2) KaliciNot'taki diziyi sil (sadece useEffect(fn)). Davranış değişti mi?
//     Değişmediyse neden yine de [not] yazmak daha doğru? - değişmedi bilmiyorum
//  3) ADIM 3'teki sonsuz döngüyü bilerek dene, sonra hemen geri al.
// ---------------------------------------------------------------------

// =====================================================================
//  CEVAPLAR
// =====================================================================
//
//  1) D effect'i:
//
//       useEffect(() => {
//         console.log("D) isim değişti →", isim);
//       }, [isim]);
//
//     Evet, sayfa açılınca D de çalışır (senin cevabın doğru). Dependency array
//     ne olursa olsun, her effect İLK render'dan sonra bir kez çalışır.
//     Dizi sadece SONRAKİ render'larda "tekrar çalışsın mı?" sorusunu cevaplar.
//
//  2) Davranış değişmez (doğru gözlem). Neden?
//     KaliciNot'ta tek state var: not. Component sadece not değişince render
//     oluyor. "Her render'dan sonra" ile "not değişince" şu an aynı şey.
//
//     O zaman neden [not]? Component büyüyünce fark ortaya çıkar. KaliciNot'a
//     bir sayaç ekledin diyelim:
//       - Dizisiz: sayaca her basışta localStorage'a boşuna yazılır.
//       - [not]:   sadece not değişince yazılır.
//     Ayrıca [not] kodu okuyana niyeti söyler: "Bu effect not'a bağlı."
//     Bugün aynı çalışan kod, yarın biri bir state eklediğinde de doğru çalışmalı.
//
//  3) Sayaç durmadan artar, sekme yavaşlar. Konsolda React'in
//     "Maximum update depth exceeded" uyarısını görebilirsin.
//     Döngü: render → effect → setSayac → sayac değişti → render → effect → ...
//     Dependency array'deki değeri effect'in kendisi değiştirdiği için döngü
//     hiç bitmiyor.
