// 04 - Effect ile veri yükleme
//
// Haftanın asıl hedefi: ürünleri backend'den getirmek. Bugün gerçek backend
// yerine 1.5 saniye bekleyip veri döndüren MOCK (sahte) bir API kullanıyoruz.
// Yarın aynı kalıba gerçek fetch'i koyacağız.

import { useEffect, useState } from "react";

// =====================================================================
//  Mock API (Gün 2'deki Promise konusunu hatırla)
// =====================================================================

interface Kitap {
  id: number;
  ad: string;
  yazar: string;
}

// C#'ta: Task<List<Kitap>> KitaplariGetirAsync()
function kitaplariGetir(): Promise<Kitap[]> {
  console.log("[mock API] GET /api/kitaplar");
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 1, ad: "Tutunamayanlar", yazar: "Oğuz Atay" },
        { id: 2, ad: "İnce Memed", yazar: "Yaşar Kemal" },
        { id: 3, ad: "Kürk Mantolu Madonna", yazar: "Sabahattin Ali" },
      ]);
    }, 1500);
  });
}

// =====================================================================
//  ADIM 1: Kalıp
// =====================================================================

function KitapListesi() {
  const [kitaplar, setKitaplar] = useState<Kitap[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  useEffect(() => {
    // useEffect'e async fonksiyon VERİLEMEZ:
    //   useEffect(async () => { ... })   ✘
    // Çünkü async fonksiyon her zaman Promise döndürür, React ise ya hiçbir şey
    // ya da cleanup fonksiyonu bekler. Çözüm: içeride async fonksiyon tanımla, çağır.
    async function yukle() {
      const gelen = await kitaplariGetir();
      // document.title = `Kİtaplar ${gelen.length}`

      setKitaplar(gelen);
      setYukleniyor(false);

    }



    yukle();
  }, []); // [] → sadece mount olunca bir kez

  if (yukleniyor) {
    return <p className="yukleniyor">Kitaplar yükleniyor...</p>;
  }

  return (
    <ul>
      {kitaplar.map((k) => (
        <li key={k.id}>
          {k.ad} <span className="soluk">({k.yazar})</span>
        </li>
      ))}
    </ul>
  );
}

// Sırayla ne oluyor?
//
//   1. İlk render: kitaplar = [], yukleniyor = true → "yükleniyor..." çizilir
//   2. Effect çalışır → istek gider (konsolda "[mock API]")
//   3. 1.5 sn sonra cevap gelir → setKitaplar + setYukleniyor(false)
//   4. Yeni render: yukleniyor = false → liste çizilir
//
// Neden [] ? Effect hiçbir state/prop kullanmıyor, o yüzden dizi boş.
// Bir kez çalışması da tam istediğimiz şey.
//
// Konsolda istek iki kez görünüyorsa: StrictMode (03). Mock API'de zararsız.
// Gerçek API'de bunu nasıl düzgün yöneteceğimizi (iptal) yarın göreceğiz.

// =====================================================================
//  ADIM 2: Neden useEffect? Render'a yazsak?
// =====================================================================
//
//   function KitapListesi() {
//     const [kitaplar, setKitaplar] = useState<Kitap[]>([]);
//     kitaplariGetir().then(setKitaplar);    ✘
//     ...
//   }
//
// render → istek → cevap → setKitaplar → render → istek → cevap → ...
// Her 1.5 saniyede bir yeni istek, sonsuza kadar. Gerçek backend'de bu,
// sunucuya durmadan istek atan bir sayfa demek.

export default function VeriYukleme() {
  const [gorunur, setGorunur] = useState(true);

  return (
    <>
      <h2>04 - Effect ile veri yükleme</h2>
      <button onClick={() => setGorunur(!gorunur)}>
        Listeyi {gorunur ? "kaldır" : "tekrar göster"}
      </button>
      <div className="kutu">{gorunur && <KitapListesi />}</div>
    </>
  );
}

// ---------------------------------------------------------------------
//  KENDİN DENE:
//  1) "Listeyi kaldır" → "tekrar göster". İstek tekrar gidiyor mu? Neden?
//     (İpucu: [] "bir kez" demek ama "component her mount olduğunda bir kez".)
// Çünkü react bunu takip etmiyor sadece ekran ilk yüklendiğind mount ediliyor.
//  2) yukleniyor state'i olmasa ne olurdu? 1.5 saniye boyunca ekranda ne görünürdü?
//     "kitaplar.length === 0 ise yükleniyor" demek neden yanlış olabilir?
//     (Backend gerçekten boş liste döndürürse?)
//  3) Kitap sayısını başlıkta göster: "Kitaplar (3)". Yüklenirken sadece "Kitaplar".
// ---------------------------------------------------------------------

// =====================================================================
//  CEVAPLAR
// =====================================================================
//
//  1) Evet, istek tekrar gider.
//
//     Senin cevabın ("sadece ekran ilk yüklendiğinde mount ediliyor") tam doğru
//     değil. Mount "sayfa ilk yüklendiğinde" değil, "component ekrana her
//     geldiğinde" olur:
//       - "Listeyi kaldır" → KitapListesi unmount olur. State'i (kitaplar,
//         yukleniyor) tamamen silinir.
//       - "Tekrar göster" → SIFIRDAN yeni bir KitapListesi mount olur.
//         State baştan başlar (kitaplar = [], yukleniyor = true), [] effect'i
//         bu yeni component için bir kez daha çalışır.
//     C# benzetmesi: nesneyi çöpe atıp new ile yenisini oluşturmak. Yeni nesnenin
//     constructor'ı yine çalışır, eski nesnenin alanları da yoktur.
//
//  2) yukleniyor olmasaydı 1.5 saniye boyunca boş bir <ul> görünürdü. Kullanıcı
//     "kitap yok" mu, "henüz gelmedi" mi anlayamazdı.
//
//     "kitaplar.length === 0 → yükleniyor" neden yanlış? Backend gerçekten boş
//     liste döndürürse ekranda sonsuza kadar "yükleniyor..." yazar.
//     İki ayrı durum var ve ikisini ayırt etmen gerekiyor:
//       - Yükleniyor:        cevap henüz gelmedi
//       - Yüklendi ama boş:  cevap geldi, içinde kitap yok
//     Bir dizinin uzunluğu bu iki durumu ayırt edemez. Ayrı bir state gerekir.
//     (Yarın üçüncü durum gelecek: hata.)
//
//  3) Başlık render'da hesaplanır, effect gerekmez (Gün 6, kural 3):
//
//       return (
//         <>
//           <h3>Kitaplar{yukleniyor ? "" : ` (${kitaplar.length})`}</h3>
//           {yukleniyor ? <p className="yukleniyor">...</p> : <ul>...</ul>}
//         </>
//       );
//
//     Ekranda gösterilen bir başlık JSX'in parçası, yani render'ın işi. Sekme
//     başlığı (document.title) olsaydı dış dünyaya dokunduğu için effect gerekirdi.
