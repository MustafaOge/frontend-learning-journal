// 02 - Sayfalama (pagination) ve backend'de arama
//
// 01'de URL'yi kurmayı gördük. Şimdi bunu ekrana bağlıyoruz. Yeni bir hook yok,
// Gün 8-9'da öğrendiklerimiz yetiyor: sayfa da arama da birer state, istek atan
// effect'in dependency'si oluyor.
//
// Bu derste gerçek backend yerine sahte bir sunucu var (23 şehir), backend'in
// yaptığının aynısını yapıyor: Where + Skip + Take. Böylece sayfa sayısı fazla
// ve backend kapalıyken de deneyebiliyorsun.

import { useEffect, useState } from "react";

// =====================================================================
//  Sahte sunucu (backend'deki ProductRepository.GetAllProducts gibi)
// =====================================================================

const SEHIRLER = [
  "Adana", "Ankara", "Antalya", "Aydın", "Balıkesir", "Bursa", "Denizli", "Diyarbakır",
  "Edirne", "Erzurum", "Eskişehir", "Gaziantep", "Hatay", "İstanbul", "İzmir", "Kayseri",
  "Kocaeli", "Konya", "Malatya", "Mersin", "Samsun", "Trabzon", "Van",
];

interface Sayfa<T> {
  items: T[];
  totalCount: number;
  totalPages: number;
}

async function sehirleriGetir(sayfa: number, boyut: number, arama: string): Promise<Sayfa<string>> {
  console.log(`[02] GET ?PageNumber=${sayfa}&PageSize=${boyut}&SearchName=${arama}`);
  await new Promise((r) => setTimeout(r, 300)); // ağ gecikmesi

  const bulunanlar = SEHIRLER.filter((s) =>
    s.toLocaleLowerCase("tr-TR").includes(arama.toLocaleLowerCase("tr-TR")),
  ); // Where
  return {
    items: bulunanlar.slice((sayfa - 1) * boyut, sayfa * boyut), // Skip + Take
    totalCount: bulunanlar.length,
    totalPages: Math.ceil(bulunanlar.length / boyut),
  };
}

// =====================================================================
//  Component
// =====================================================================

const BOYUT = 5;

export default function Sayfalama() {
  const [sayfa, setSayfa] = useState(1);
  const [arama, setArama] = useState("");
  const [sonuc, setSonuc] = useState<Sayfa<string> | null>(null);

  // ADIM 1: sayfa veya arama değişince istek at.
  // Gün 9'daki effect'in aynısı, sadece dependency'ye sayfa ve arama eklendi.
  // (Kısa olsun diye burada hata ve AbortController yok. Alıştırmada var.)
  useEffect(() => {
    let iptal = false;
    sehirleriGetir(sayfa, BOYUT, arama).then((gelen) => {
      if (!iptal) setSonuc(gelen);
    });
    return () => {
      iptal = true;
    };
  }, [sayfa, arama]);

  // ADIM 2: arama değişince sayfayı 1'e al.
  // Neden? 4. sayfadayken "a" yazarsan sonuç 2 sayfa olabilir. 4. sayfa artık
  // yok, boş liste görürsün. Yeni aramada her zaman baştan başla.
  //
  // Bunu effect'te değil, olayın kendisinde (onChange) yapıyoruz:
  // "arama değişti → sayfayı sıfırla" bir side effect değil, kullanıcının
  // yaptığı işin parçası. İki setState aynı olayda → tek render.
  function aramaDegisti(yeni: string) {
    setArama(yeni);
    setSayfa(1);
  }

  // ADIM 3: butonların ne zaman pasif olacağı hesaplanan değer, state değil.
  const toplamSayfa = sonuc?.totalPages ?? 0;
  const oncekiVar = sayfa > 1;
  const sonrakiVar = sayfa < toplamSayfa;

  return (
    <>
      <h2>02 - Sayfalama</h2>
      <input
        type="search"
        className="arama-kutusu"
        placeholder="Şehir ara..."
        value={arama}
        onChange={(e) => aramaDegisti(e.target.value)}
      />

      {sonuc && (
        <div className="kutu">
          <p className="soluk">{sonuc.totalCount} şehir bulundu</p>
          <ul>
            {sonuc.items.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>

          {/* Tek sayfa varsa sayfalamayı hiç gösterme */}
          {toplamSayfa > 1 && (
            <div className="sayfalama">
              <button disabled={!oncekiVar} onClick={() => setSayfa((s) => s - 1)}>
                ‹ Önceki
              </button>
              <span>
                Sayfa {sayfa} / {toplamSayfa}
              </span>
              <button disabled={!sonrakiVar} onClick={() => setSayfa((s) => s + 1)}>
                Sonraki ›
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

// ---------------------------------------------------------------------
//  KENDİN DENE (F12 → Console açık):
//  1) Sonraki'ye bas. Console'da hangi istek gitti? Son sayfada Sonraki ne oluyor?
//
//  2) 5. sayfaya git, aramaya "an" yaz. Kaçıncı sayfadasın?
//     Sonra aramaDegisti'deki setSayfa(1) satırını sil ve tekrar dene. Ne gördün?
//     (Denedikten sonra satırı geri koy.)
//    ilk olarak an yazınca ilk sayfaya geçiyorum ama setSayfa(1) silince Sayfa 5 / 2 oluyor.
//  3) Aramaya hızlıca "trabzon" yaz. Console'da kaç istek var?
//     Alıştırmada bunu dünkü useDebounce ile çözeceksin.
// 7 istek var
// ---------------------------------------------------------------------
