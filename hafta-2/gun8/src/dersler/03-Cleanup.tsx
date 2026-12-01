// 03 - Cleanup
//
// Bazı side effect'ler "açık kalır": setInterval her saniye çalışmaya devam eder.
// Component ekrandan kalkınca (unmount) bunu kapatmazsak timer arkada çalışmaya
// devam eder. useEffect'in cleanup fonksiyonu bunun için var.

import { useEffect, useState } from "react";

// =====================================================================
//  ADIM 1: Cleanup'sız saat (BOZUK)
// =====================================================================

function BozukSaat() {
  const [saniye, setSaniye] = useState(0);

  useEffect(() => {
    setInterval(() => {
      console.log("BozukSaat: tik");
      setSaniye((s) => s + 1);
    }, 1000);
  }, []);

  return (
    <div className="kutu">
      <strong>Bozuk saat:</strong> {saniye} sn
    </div>
  );
}

// Ekranda iki belirti var:
//
//   1. Saat saniyede 2 artıyor. Neden?
//      StrictMode, geliştirme sırasında her component'i bilerek
//      "ekrana koy → kaldır → tekrar koy" yapar. Effect iki kez çalışır,
//      iki ayrı setInterval açılır. Hiçbiri kapanmaz.
//      (StrictMode sadece "npm run dev"de böyle. Build'de bir kez çalışır.
//       Ama bu hatayı bulsun diye var: gerçek hayatta da sayfa değiştirip
//       geri gelince aynı şey olur.)
//
//   2. "Gizle"ye bas. Saat ekrandan kalktı ama konsolda "tik" devam ediyor.
//      Timer'ı kimse kapatmadı.

// =====================================================================
//  ADIM 2: Cleanup'lı saat (DOĞRU)
// =====================================================================

function Saat() {
  const [saniye, setSaniye] = useState(0);
  const [aralikMs, setAralikMs] = useState(1000);

  useEffect(() => {
    console.log(`Saat: başladı (${aralikMs} ms)`);
    const id = setInterval(() => {
      setSaniye((s) => s + 1);
    }, aralikMs);

    // Effect'ten döndürülen fonksiyon = cleanup
    return () => {
      console.log(`Saat: cleanup (${aralikMs} ms)`);
      clearInterval(id);
    };
  }, [aralikMs]);

  return (
    <div className="kutu">
      <div className="satir">
        <strong>Saat:</strong> {saniye}
        <button onClick={() => setAralikMs(1000)} disabled={aralikMs === 1000}>
          Normal
        </button>
        <button onClick={() => setAralikMs(200)} disabled={aralikMs === 200}>
          Hızlı
        </button>
      </div>
    </div>
  );
}

// Cleanup fonksiyonu NE ZAMAN çalışır?
//
//   1. Component unmount olunca, yani ekrandan kalkınca ("Gizle").
//   2. Dependency değişince, YENİ effect çalışmadan ÖNCE.
//      "Hızlı"ya bas, konsola bak:
//        Saat: cleanup (1000 ms)   ← eski timer kapandı
//        Saat: başladı (200 ms)       ← yenisi açıldı
//
// Effect'in lifecycle'ı:  başla → (cleanup → başla) → ... → cleanup
//
// C# karşılığı: IDisposable. useEffect = constructor'da kaynak açmak,
// return () => ... = Dispose(). using bloğu bitince Dispose çağrıldığı gibi,
// component unmount olunca React cleanup'ı çağırır.
//
// Hangi effect'lerin cleanup'ı olur?
//   setInterval / setTimeout   → clearInterval / clearTimeout
//   addEventListener           → removeEventListener
//   fetch                      → isteği iptal et (yarın)
//   document.title             → genelde gerekmez

// =====================================================================
//  Gizle / göster
// =====================================================================

export default function Cleanup() {
  const [bozukGorunur, setBozukGorunur] = useState(false);
  const [saatGorunur, setSaatGorunur] = useState(true);

  return (
    <>
      <h2>03 - Cleanup</h2>

      <div className="satir">
        <button onClick={() => setBozukGorunur(!bozukGorunur)}>
          Bozuk saati {bozukGorunur ? "gizle" : "göster"}
        </button>
        <button onClick={() => setSaatGorunur(!saatGorunur)}>
          Saati {saatGorunur ? "gizle" : "göster"}
        </button>
      </div>

      {bozukGorunur && <BozukSaat />}
      {saatGorunur && <Saat />}
    </>
  );
}

// ---------------------------------------------------------------------
//  KENDİN DENE:
//  1) BozukSaat'i göster, 3 saniye bekle, gizle. Konsolda "tik" devam ediyor mu?
//     Sonra BozukSaat'i cleanup ekleyerek düzelt. Saat artık 1'er artıyor mu?
//  2) Saat'teki setSaniye((s) => s + 1) yerine setSaniye(saniye + 1) yaz.
//     Ne oldu? (İpucu: effect'in içindeki saniye hangi render'ın fotoğrafı?
//     Gün 6, 01-RenderAni.) Lint ne diyor?
//  3) Pencere genişliğini gösteren bir component yaz:
//       window.addEventListener("resize", ...) ve cleanup'ında removeEventListener.
//     Genişlik: window.innerWidth
// ---------------------------------------------------------------------

// =====================================================================
//  CEVAPLAR
// =====================================================================
//
//  1) Evet, gizledikten sonra da konsolda "tik" devam eder. Component gitti
//     ama setInterval'i kimse kapatmadı. Düzeltme Saat'tekiyle aynı:
//
//       useEffect(() => {
//         const id = setInterval(() => {
//           console.log("BozukSaat: tik");
//           setSaniye((s) => s + 1);
//         }, 1000);
//         return () => clearInterval(id);
//       }, []);
//
//     Artık 1'er artar. StrictMode'un "mount → unmount → mount" testinde
//     ilk interval cleanup ile kapandığı için geriye tek interval kalıyor.
//
//  2) Saat 1'de takılıp kalır.
//     Effect sadece aralikMs değişince yeniden kurulur. İçindeki fonksiyon,
//     effect'in kurulduğu render'ın fotoğrafını görür: saniye = 0.
//     Her saniye setSaniye(0 + 1) çalışır → hep 1.
//
//     Lint uyarır: "React Hook useEffect has a missing dependency: 'saniye'".
//     Diziye saniye eklersen çalışır, ama bu sefer her saniye interval kapatılıp
//     yeniden açılır (konsoldaki "cleanup / başladı" loglarına bak).
//     En temizi updater: setSaniye((s) => s + 1). Effect saniye'yi hiç
//     okumadığı için diziye de girmesi gerekmez.
//
//  3) Pencere genişliği:
//
//       function PencereGenisligi() {
//         const [genislik, setGenislik] = useState(window.innerWidth);
//
//         useEffect(() => {
//           function boyutDegisti() {
//             setGenislik(window.innerWidth);
//           }
//           window.addEventListener("resize", boyutDegisti);
//           return () => window.removeEventListener("resize", boyutDegisti);
//         }, []);
//
//         return <div className="kutu">Genişlik: {genislik}px</div>;
//       }
//
//     Dikkat: removeEventListener'a AYNI fonksiyonu vermen gerekir. Bu yüzden
//     fonksiyona isim verdik (boyutDegisti). İki ayrı arrow function yazsaydın
//     (addEventListener("resize", () => ...) ve removeEventListener("resize", () => ...))
//     bunlar iki farklı fonksiyon olurdu, listener hiç kaldırılmazdı.
//     C#'taki event += Handler / event -= Handler ile aynı kural.
