// 01 - Side effect ve useEffect
//
// Bugünün amacı: Render dışında kalan işleri (sayfa başlığı, timer,
// API isteği) nereye yazacağımızı öğrenmek.
//
// F12 → Console açık dursun. Bugün her şeyi konsoldan izleyeceğiz.

import { useEffect, useState } from "react";

// =====================================================================
//  ADIM 1: Hatırlatma: render "saf" olmalı
// =====================================================================
//
// Gün 6'dan kural: Render = bir fonksiyon çağrısı. Aynı state ile her
// çağrıldığında aynı JSX'i döndürmeli, başka hiçbir şeye dokunmamalı.
//
// Ama gerçek uygulamada "dış dünyaya" dokunmamız gerekiyor:
//   - Sekmedeki sayfa başlığını değiştirmek (document.title)
//   - Bir timer başlatmak (setInterval)
//   - Backend'den veri istemek (fetch)
//   - localStorage'a bir şey yazmak
//
// Bunlara SIDE EFFECT (yan etki) denir. Bunları nereye yazacağız?
//
// İki yer var:
//   1. Olay / event (onClick, onChange): Side effect'i KULLANICI bir şey yaptığı için yapıyorsan.
//      Örnek: "Sepete ekle"ye basınca sepete ekle. Bunu zaten biliyorsun.
//   2. useEffect: Side effect'i EKRANDA BİR ŞEY GÖRÜNDÜĞÜ için yapıyorsan.
//      Örnek: "Ürün listesi ekrandaysa, ürünleri backend'den getir."
//      Kimse bir butona basmadı. Ekranın açılmış olması yeterli sebep.

// =====================================================================
//  ADIM 2: İlk useEffect
// =====================================================================

function BaslikSayaci() {
  const [sayac, setSayac] = useState(0);

  console.log("1) render: sayac =", sayac);

  useEffect(() => {
    console.log("2) effect: başlık güncelleniyor →", sayac);
    document.title = sayac === 0 ? "henüz tıklanmadı" : `${sayac} kez tıklandı`;
  });

  return (
    <div className="kutu">
      <strong>Tıklama:</strong> {sayac}{" "}
      <button onClick={() => setSayac(sayac + 1)}>+1</button>
      <p className="soluk">Tarayıcı sekmesindeki başlığa bak.</p>
    </div>
  );
}

// Butona bas ve konsoldaki SIRAYA bak:
//
//   1) render: sayac = 1
//   2) effect: başlık güncelleniyor → 1
//
// useEffect'e verdiğin fonksiyonu React HEMEN çalıştırmaz. Not alır.
// Önce render biter, ekran çizilir, SONRA notu çalıştırır.
//
//   useEffect(() => { ... })  =  "Ekran çizildikten sonra şunu yap."
//
// C# / Blazor bildiysen: OnAfterRender'a çok benziyor.
//
// (Konsolda her şey iki kez görünüyorsa: StrictMode. 03'te sebebini göreceğiz.)

// =====================================================================
//  ADIM 3: "document.title'ı render'ın içine yazsam da çalışıyor?"
// =====================================================================
//
// Evet, bu örnekte çalışır. Ama:
//   - React bazen render'ı ekrana basmadan çöpe atabilir. Başlık yine değişmiş olur.
//   - Yarın burada bir API isteği olacak. Render'a yazarsan her render'da
//     yeni istek gider. İstek gelince setState → yeni render → yeni istek → ...
//     Sonsuz döngü. (Gün 6'daki beyaz sayfanın kardeşi.)
//
// Kural: Render'ın tek işi JSX hesaplamak. Dışarıya dokunan her şey
// ya olayda ya da useEffect'te.

export default function SideEffect() {
  return (
    <>
      <h2>01 - Side effect ve useEffect</h2>
      <BaslikSayaci />
    </>
  );
}

// ---------------------------------------------------------------------
//  KENDİN DENE:
//  1) Sayaç 0 iken başlıkta "0 kez tıklandı" yerine "Henüz tıklanmadı" yazsın.
//  2) Aşağıdakilerin her biri için karar ver: olay mı, useEffect mi?
//       a) "Kaydet"e basınca harcamayı listeye ekle  - olay
//       b) Sayfa açılınca ürünleri backend'den getir - useEffect
//       c) Sepet her değiştiğinde localStorage'a yaz - olay
//       d) "Sil"e basınca onay sor - olay
// ---------------------------------------------------------------------
//     Cevaplar: a) olay  b) effect  c) effect  d) olay

// =====================================================================
//  CEVAPLAR
// =====================================================================
//
//  1) Effect'in içinde koşul:
//
//       useEffect(() => {
//         document.title = sayac === 0 ? "Henüz tıklanmadı" : `${sayac} kez tıklandı`;
//       });
//
//     Koşul render'da da hesaplanabilirdi (const baslik = ...), effect'e sadece
//     document.title = baslik kalırdı. İkisi de doğru.
//
//  2) a) olay  b) useEffect  c) useEffect  d) olay
//
//     Senin cevabında c) "olay" yazıyor. Neden effect?
//     Sepeti değiştiren TEK bir yer yok: "Sepete ekle", "−" butonu, ileride
//     "Sepeti boşalt"... Her olaya localStorage.setItem yazarsan birini unutursun.
//     Asıl kural "sepet NE ZAMAN değişirse değişsin, localStorage onunla aynı olsun".
//     Bu bir olaya değil, bir değere bağlı → useEffect(..., [sepet]).
//     (02'deki KaliciNot tam olarak bu.)
//
//     Ayırt etme sorusu: "Bu iş BİR butona mı bağlı, yoksa BİR değere mi?"
//       Butona bağlı → olay     (Kaydet, Sil, onay sor)
//       Değere bağlı → effect   (sepet değişince kaydet, ekran açılınca getir)
