// 01 - Custom hook: mantığı component'ten dışarı çıkarmak
//
// Magaza.tsx büyüdü: 4 state, 2 effect, sepet fonksiyonları... Hepsi tek dosyada.
// C#'ta uzun bir metodu ne yaparsın? Bir kısmını ayrı bir metoda çıkarırsın
// (extract method). React'ta bunun adı custom hook.
//
// Custom hook = adı "use" ile başlayan ve içinde hook (useState, useEffect...)
// kullanan sıradan bir fonksiyon. Yeni bir React özelliği değil, sadece bir kural.

import { useEffect, useState } from "react";

// =====================================================================
//  ADIM 1: En basit custom hook
// =====================================================================

// Bir sayaç: değer + artır + sıfırla. Normal bir fonksiyon gibi yazılıyor,
// tek farkı içinde useState çağırması.
function useSayac(baslangic: number) {
  const [deger, setDeger] = useState(baslangic);

  function artir() {
    setDeger((d) => d + 1);
  }

  function sifirla() {
    setDeger(baslangic);
  }

  // Ne döndüreceğine sen karar verirsin. Burada bir nesne döndürüyoruz.
  return { deger, artir, sifirla };
}

// Aynı hook'u iki component kullanıyor.
function SayacA() {
  const sayac = useSayac(0);
  return (
    <div className="kutu">
      A: <strong>{sayac.deger}</strong>{" "}
      <button onClick={sayac.artir}>+1</button>{" "}
      <button onClick={sayac.sifirla}>Sıfırla</button>
    </div>
  );
}

function SayacB() {
  const { deger, artir } = useSayac(100); // destructuring ile de alınabilir
  return (
    <div className="kutu">
      B: <strong>{deger}</strong> <button onClick={artir}>+1</button>
    </div>
  );
}

// ÖNEMLİ: Custom hook state'i PAYLAŞTIRMAZ, sadece MANTIĞI paylaştırır.
// A'nın +1'ine basınca B değişmez. Her çağrı kendi useState'ini oluşturur.
// Tıpkı bir C# sınıfından iki ayrı nesne (new) oluşturmak gibi.

// =====================================================================
//  ADIM 2: İçinde effect olan hook
// =====================================================================

// Pencerenin genişliğini takip eder. State + effect + cleanup, hepsi hook'un içinde.
// Kullanan component bunların hiçbirini görmez, sadece bir sayı alır.
function usePencereGenisligi() {
  const [genislik, setGenislik] = useState(window.innerWidth);

  useEffect(() => {
    function guncelle() {
      setGenislik(window.innerWidth);
    }
    window.addEventListener("resize", guncelle);
    return () => window.removeEventListener("resize", guncelle); // cleanup (Gün 8)
  }, []);

  return genislik;
}

function PencereBilgisi() {
  const genislik = usePencereGenisligi();
  return (
    <div className="kutu">
      Pencere genişliği: <strong>{genislik}px</strong>{" "}
      <span className="soluk">({genislik < 600 ? "dar ekran" : "geniş ekran"})</span>
    </div>
  );
}

// =====================================================================
//  Kurallar
// =====================================================================
//
// 1. Adı "use" ile başlamalı. React ve lint bu sayede onun hook olduğunu anlar.
// 2. Hook'lar sadece component'in (veya başka bir hook'un) EN ÜSTÜNDE çağrılır.
//    if, for, veya bir fonksiyonun içinde çağrılmaz:
//
//      if (giris) { const s = useSayac(0); }   // YANLIŞ
//
//    Neden? React state'leri çağrılma SIRASINA göre hatırlar (1. useState,
//    2. useState...). Sıra render'dan render'a değişirse state'ler karışır.
// 3. Ne zaman hook'a çıkarmalı? Bir component'te birbirine ait birkaç state ve
//    effect varsa ve bunlara bir isim verebiliyorsan ("ürünleri yükle",
//    "pencere genişliği"). Tek bir useState için hook yazmaya gerek yok.

export default function CustomHook() {
  return (
    <>
      <h2>01 - Custom hook</h2>
      <SayacA />
      <SayacB />
      <PencereBilgisi />
    </>
  );
}

// ---------------------------------------------------------------------
//  KENDİN DENE:
//  1) A'nın +1'ine birkaç kez bas. B değişiyor mu? Neden?
// B Değişmiyor sebebi hook içinde bulunan stateleri paylaşmaz çağırıldığında yerde yeni bir UseState oluşturur.
//  2) Pencereyi daralt / genişlet (ya da F12'yi aç kapa). Sayı değişiyor mu?
// evet 1707px den 500px kadar küçülüyor
//  3) useSayac'ın adını sayacKullan yap. `npm run lint` ne diyor?
// use ile başlatmam için uyarı veryor   × react-hooks(rules-of-hooks): React Hook "useState" is called in function "sayacKullan" that is neither a React function component nor a custom React Hook function. React component names must start with an uppercase letter. React Hook names must start with the word "use".
// ---------------------------------------------------------------------
