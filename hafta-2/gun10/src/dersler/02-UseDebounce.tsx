// 02 - useDebounce: "yazmayı bırakınca" haber ver
//
// Arama kutusuna "monitör" yazınca 7 tuş basılır. Her tuşta backend'e istek
// gitseydi 7 istek giderdi, oysa bize sadece sonuncusu lazım.
//
// Debounce: değer değişince hemen değil, bir süre (ör. 300 ms) daha değişmezse
// güncelle. Hızlı yazarken sayaç sürekli baştan başlar, durunca tek sefer çalışır.
// (Asansör kapısı gibi: biri girdikçe kapanma süresi baştan başlar.)

import { useEffect, useState } from "react";

// =====================================================================
//  Hook
// =====================================================================

function useDebounce(deger: string, gecikmeMs: number): string {
  // Gecikmeli değer ayrı bir state. Başta normal değerle aynı.
  const [gecikmeli, setGecikmeli] = useState(deger);

  useEffect(() => {
    // deger her değiştiğinde: "gecikmeMs sonra gecikmeli'yi güncelle" diye kur.
    const zamanlayici = setTimeout(() => setGecikmeli(deger), gecikmeMs);

    // deger süre dolmadan TEKRAR değişirse React önce bu cleanup'ı çalıştırır:
    // eski zamanlayıcı iptal olur, yenisi kurulur. Yani sayaç baştan başlar.
    return () => clearTimeout(zamanlayici);
  }, [deger, gecikmeMs]);

  return gecikmeli;
}

// Sıra ("mon" yazarken, gecikme 500 ms):
//   "m"  → zamanlayıcı kuruldu (500 ms)
//   "mo" → 100 ms sonra: cleanup, "m"nin zamanlayıcısı iptal, yenisi kuruldu
//   "mon"→ 100 ms sonra: cleanup, "mo"nunki iptal, yenisi kuruldu
//   ... 500 ms hiç tuşa basılmadı → setGecikmeli("mon") → tek güncelleme
//
// Gün 9'daki AbortController ile aynı fikir: cleanup "eskisini iptal et" demek.

// =====================================================================
//  Deneme: kaç istek giderdi?
// =====================================================================

// Sahte sunucu: log'a yazar, 100 ms sonra cevap verir. Yarın burada gerçek fetch olacak.
async function sahteIstek(aranan: string): Promise<void> {
  console.log(`[02] GET ?SearchName=${aranan}`);
  await new Promise((resolve) => setTimeout(resolve, 100));
}

export default function UseDebounce() {
  const [arama, setArama] = useState("");
  const gecikmeliArama = useDebounce(arama, 500);

  // Gerçek istek atmıyoruz, sadece sayıyoruz. (Gerçeğini yarın yapacağız.)
  const [aninda, setAninda] = useState<string[]>([]);
  const [gecikmeli, setGecikmeliListe] = useState<string[]>([]);

  function aramaDegisti(yeni: string) {
    setArama(yeni);
    setAninda((liste) => [...liste, yeni]); // her tuşta bir "istek"
  }

  // Gecikmeli değer değişince istek at. Gün 9'daki Magaza'daki gibi:
  // effect'in dependency'si değişince istek gidiyor, cevap gelince state güncelleniyor.
  useEffect(() => {
    if (gecikmeliArama === "") return; // boş arama için istek atmıyoruz
    sahteIstek(gecikmeliArama).then(() => {
      setGecikmeliListe((liste) => [...liste, gecikmeliArama]);
    });
  }, [gecikmeliArama]);

  function temizle() {
    setArama("");
    setAninda([]);
    setGecikmeliListe([]);
  }

  return (
    <>
      <h2>02 - useDebounce</h2>
      <div className="satir">
        <input
          type="search"
          placeholder='Hızlıca "monitör" yaz...'
          value={arama}
          onChange={(e) => aramaDegisti(e.target.value)}
        />
        <button onClick={temizle}>Temizle</button>
      </div>

      <div className="kutu">
        <p>
          Debounce'suz: <strong className="hatali">{aninda.length} istek</strong>{" "}
          <span className="soluk">{aninda.map((a) => `"${a}"`).join(", ")}</span>
        </p>
        <p>
          Debounce'lu (500 ms): <strong className="basarili">{gecikmeli.length} istek</strong>{" "}
          <span className="soluk">{gecikmeli.map((a) => `"${a}"`).join(", ")}</span>
        </p>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------
//  KENDİN DENE:
//  1) "monitör"ü hızlıca yaz. İki satırda kaç istek var
// debounce olmadan 6 istek var debounce ekleyince istek sayısı 1'e düşüyor.
//  2) Şimdi yavaş yaz: her harften sonra 1 saniye bekle. Ne değişti?
// iki taraftada 7 istek atıldı 500ms üzerinde beklediğim için her harf sonrası istek attı.
//  3) useDebounce'taki `return () => clearTimeout(zamanlayici);` satırını
//     sil, hızlıca yaz. Debounce'lu satır ne oldu? Neden?
// clearTimeout kullanmasaydık, kullanıcı "abc" yazarken arka arkaya 3 ayrı zamanlayıcı kurulur ve üçü de sırayla tetiklenirdi
// ---------------------------------------------------------------------
