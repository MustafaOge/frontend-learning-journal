// 03 - Yarış durumu (race condition) ve iptal
//
// Arama kutusuna "mo" yazdın: önce "m" için, sonra "mo" için istek gitti.
// Hangisi önce döner? Bilemezsin. "m"nin cevabı geç gelirse ekranda "mo" yazarken
// "m"nin sonuçları durur. Bu bir yarış: cevaplar istediğin sırada gelmiyor.
//
// Lokal backend çok hızlı, yarışı görmek zor. O yüzden yavaş bir internet
// taklidi yapıyoruz: KISA aramalar UZUN beklesin. Böylece eski istek hep sonra
// döner, hata her seferinde görünür. (Gerçekte sıra rastgeledir, o yüzden daha
// sinsi: testte çalışır, kullanıcıda bozulur.)

import { useEffect, useState } from "react";

interface ProductDto {
  id: number;
  name: string;
}

interface PagedResult<T> {
  items: T[];
}

function bekle(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// "k" → 1600 ms, "kl" → 1200 ms, "kla" → 800 ms ...
function yapayGecikme(aranan: string) {
  return Math.max(2000 - aranan.length * 400, 200);
}

async function urunAra(aranan: string, signal?: AbortSignal): Promise<ProductDto[]> {
  await bekle(yapayGecikme(aranan));
  // Beklerken iptal edildiysek hiç istek atma: AbortError fırlatır.
  // (signal yoksa, yani bozuk ve bayrak sürümlerinde, bu satır bir şey yapmaz.)
  signal?.throwIfAborted();

  console.log(`[03] GET ?SearchName=${aranan}`);
  // fetch'in ikinci parametresi ayarlar: method, headers, body, signal...
  const res = await fetch(
    `/api/Product/GetAllProducts?PageSize=100&SearchName=${encodeURIComponent(aranan)}`,
    { signal },
  );
  if (!res.ok) throw new Error(`Sunucu ${res.status} döndü`);

  const sayfa: PagedResult<ProductDto> = await res.json();
  return sayfa.items;
}

// Sonucu, HANGİ arama için geldiğiyle birlikte saklıyoruz ki yarışı görebilelim.
interface Sonuc {
  aranan: string;
  adlar: string[];
}

// =====================================================================
//  ADIM 1: BOZUK. Her cevap geldiği anda ekrana yazılıyor
// =====================================================================

function BozukArama({ aranan }: { aranan: string }) {
  const [sonuc, setSonuc] = useState<Sonuc | null>(null);

  useEffect(() => {
    async function ara() {
      const urunler = await urunAra(aranan);
      console.log(`[03] bozuk: "${aranan}" cevabı geldi, ekrana yazılıyor`);
      setSonuc({ aranan, adlar: urunler.map((u) => u.name) });
    }
    ara();
  }, [aranan]);

  return <SonucKutusu aranan={aranan} sonuc={sonuc} />;
}

// "mon" yaz (hızlıca). Sırayla:
//   "m"   isteği başlar (1600 ms)
//   "mo"  isteği başlar (1200 ms)
//   "mon" isteği başlar (800 ms)
//   "mon" döner → ekranda Monitör                  ✓
//   "mo"  döner → ekranda Monitör, Mouse           ✘
//   "m"   döner → ekranda Monitör, Mouse, Webcam   ✘ kutuda hâlâ "mon" yazıyor!
//
// Effect'in eski çalışmaları "artık beni kimse beklemiyor" diye bilmiyor.

// =====================================================================
//  ADIM 2: Bayrak ile eski cevabı YOK SAY
// =====================================================================

function BayrakliArama({ aranan }: { aranan: string }) {
  const [sonuc, setSonuc] = useState<Sonuc | null>(null);

  useEffect(() => {
    let gecersiz = false;

    async function ara() {
      const urunler = await urunAra(aranan);
      if (gecersiz) {
        console.log(`[03] bayrak: "${aranan}" cevabı geldi ama eski, yok sayıldı`);
        return;
      }
      setSonuc({ aranan, adlar: urunler.map((u) => u.name) });
    }
    ara();

    // aranan değişince React önce bu cleanup'ı çalıştırır (Gün 8, 03).
    // Böylece eski effect'in bayrağı true olur.
    return () => {
      gecersiz = true;
    };
  }, [aranan]);

  return <SonucKutusu aranan={aranan} sonuc={sonuc} />;
}

// Nasıl çalışıyor? Her effect çalışması KENDİ gecersiz değişkenini oluşturur
// (closure, Gün 6). "m"nin effect'i ile "mo"nun effect'i farklı değişkenlere
// bakıyor. "mo" gelince React, "m"nin cleanup'ını çağırır → "m"nin gecersiz'i true.
//
// Eksiği: istek yine de sonuna kadar gidiyor, cevap boşuna indiriliyor.

// =====================================================================
//  ADIM 3: AbortController ile isteği İPTAL ET
// =====================================================================
//
// C#'taki CancellationTokenSource / CancellationToken ile birebir aynı fikir:
//
//   var cts = new CancellationTokenSource();       const controller = new AbortController();
//   await http.GetAsync(url, cts.Token);            await fetch(url, { signal: controller.signal });
//   cts.Cancel();                                   controller.abort();
//   catch (OperationCanceledException)              catch → e.name === "AbortError"

function IptalliArama({ aranan }: { aranan: string }) {
  const [sonuc, setSonuc] = useState<Sonuc | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function ara() {
      try {
        const urunler = await urunAra(aranan, controller.signal);
        setSonuc({ aranan, adlar: urunler.map((u) => u.name) });
      } catch (e) {
        // İptal bir hata değil, bizim isteğimiz. Kullanıcıya gösterme.
        if (e instanceof DOMException && e.name === "AbortError") {
          console.log(`[03] abort: "${aranan}" isteği iptal edildi`);
          return;
        }
        throw e; // gerçek hataları yutma (bu örnekte hata state'i yok, 02'ye bak)
      }
    }
    ara();

    return () => controller.abort();
  }, [aranan]);

  return <SonucKutusu aranan={aranan} sonuc={sonuc} />;
}

// İptal edilen fetch, AbortError ile reject olur. O yüzden try/catch şart:
// catch'te AbortError'u sessizce geç, gerisini normal hata gibi işle.
//
// Bayraktan farkı:
//   - İstek gerçekten kesilir. Sunucu cevabı yarıda kalır, indirilmez.
//   - Bu örnekte iptal çoğu zaman yapay beklemede oluyor ve throwIfAborted()
//     istek hiç atılmadan AbortError fırlatıyor. Konsolda "GET" satırı bile
//     çıkmıyor. İstek yoldayken iptal edilirse fetch'in kendisi AbortError fırlatır,
//     Network sekmesinde "(canceled)" görünür.
//
// StrictMode da artık sorun değil: "mount → unmount → mount" testinde ilk
// effect'in isteği cleanup'ta iptal edilir, geriye tek istek kalır.

// =====================================================================
//  Ortak görünüm
// =====================================================================

function SonucKutusu({ aranan, sonuc }: { aranan: string; sonuc: Sonuc | null }) {
  if (!sonuc) return <p className="yukleniyor">Aranıyor...</p>;

  const eslesiyor = sonuc.aranan === aranan;

  return (
    <>
      <p>
        Kutuda: <code>"{aranan}"</code>, ekrandaki sonuç: <code>"{sonuc.aranan}"</code> için{" "}
        {eslesiyor ? (
          <span className="basarili">✓ eşleşiyor</span>
        ) : (
          <span className="hatali">✘ eşleşmiyor</span>
        )}
      </p>
      <p>{sonuc.adlar.length > 0 ? sonuc.adlar.join(", ") : "(sonuç yok)"}</p>
    </>
  );
}

type Surum = "bozuk" | "bayrak" | "abort";

export default function YarisVeIptal() {
  const [aranan, setAranan] = useState("");
  const [surum, setSurum] = useState<Surum>("bozuk");

  return (
    <>
      <h2>03 - Yarış durumu ve iptal</h2>
      <div className="satir">
        {(["bozuk", "bayrak", "abort"] as const).map((s) => (
          <button key={s} onClick={() => setSurum(s)} disabled={surum === s}>
            {s}
          </button>
        ))}
      </div>
      <input
        type="search"
        className="arama-kutusu"
        placeholder={`"mon" yaz, hızlıca`}
        value={aranan}
        onChange={(e) => setAranan(e.target.value)}
      />
      <div className="kutu">
        {/* key: sürüm değişince eski component tamamen gitsin, yenisi sıfırdan başlasın. */}
        {surum === "bozuk" && <BozukArama key="bozuk" aranan={aranan} />}
        {surum === "bayrak" && <BayrakliArama key="bayrak" aranan={aranan} />}
        {surum === "abort" && <IptalliArama key="abort" aranan={aranan} />}
      </div>
    </>
  );
}

// ---------------------------------------------------------------------
//  KENDİN DENE (Console açık):
//  1) "bozuk"ta "mon" yaz. Kırmızı "eşleşmiyor"u gör. Konsoldaki sıraya bak.
//  2) Aynısını "bayrak" ve "abort"ta yap. Konsol logları nasıl farklı?
//     Hangisinde "[03] GET" satırı daha az?
//  3) "abort"ta catch'teki AbortError kontrolünü sil. Hızlı yazınca Console'da
//     ne çıkıyor? Ekranda bir hata state'i olsaydı kullanıcı ne görürdü?
//  4) Bu yarış sadece aramada mı olur? Ürün detay sayfasında 1, 2, 3 numaralı
//     ürünlere hızlıca tıklasan ne olur?
//  5) "abort"ta hızlı yazınca bile her harf için bir effect kuruluyor. Gerçek
//     bir backend'de bunu nasıl azaltırsın? (İpucu: dünün debounce bonusu.)
// ---------------------------------------------------------------------
