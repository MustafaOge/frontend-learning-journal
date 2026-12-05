// 01 - TanStack Query: veri yüklemeyi kütüphaneye bırakmak
//
// Dün elle yazdığın useUrunler (yanında: useUrunlerElle.ts) şunları yapıyor:
//   - 3 state: sonuc, yukleniyor, hata (+ denemeNo)
//   - effect: sorgu değişince istek at
//   - AbortController: eski isteği iptal et
//   - tekrarDene
//
// Her veri yükleyen ekranda bunun aynısını yazacaktın. TanStack Query bunların
// hepsini tek bir hook'ta yapıyor: useQuery. Üstüne iki şey ekliyor:
//   - cache: aynı veriyi ikinci kez isteme, hatırla
//   - retry: hata olursa birkaç kez daha dene
//
// Kurulum main.tsx'te yapıldı (QueryClientProvider). Sen sadece useQuery'yi kullanıyorsun.

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";

const BOYUT = 5;

export default function TanStackQuery() {
  const [sayfa, setSayfa] = useState(1);

  // ===================================================================
  //  1. useQuery: iki şey veriyorsun
  // ===================================================================
  const sorgu = useQuery({
    staleTime: 30_000,
    // queryKey: bu verinin "adı". useEffect'in dependency array'i gibi:
    // içindeki bir değer değişince yeni istek gider.
    queryKey: ["sehirler", sayfa],

    // queryFn: veriyi getiren fonksiyon. signal'i TanStack veriyor,
    // gerekince isteği kendisi iptal ediyor (AbortController'ı sen yazmıyorsun).
    queryFn: ({ signal }) => sehirleriGetir(sayfa, BOYUT, signal),

    // 4. bölümde anlatılıyor.
    placeholderData: keepPreviousData,
  });

  // ===================================================================
  //  2. Ne dönüyor? (dünkü state'lerin karşılığı)
  // ===================================================================
  //   sorgu.data       → gelen veri (ilk yüklemede undefined)
  //   sorgu.isPending  → hiç veri yok, ilk kez yükleniyor   (dünkü yukleniyor)
  //   sorgu.isError    → hata oldu
  //   sorgu.error      → hatanın kendisi (Error nesnesi)  (dünkü hata)
  //   sorgu.refetch()  → tekrar dene                     (dünkü tekrarDene)
  //   sorgu.isFetching → arka planda istek gidiyor mu (veri olsa bile)

  // ===================================================================
  //  3. Cache: aynı key ikinci kez istenmez
  // ===================================================================
  // Sayfa 1 → 2 → 1'e dönünce: ["sehirler", 1] zaten cache'te.
  // Ekrana HEMEN gelir, istek ya hiç gitmez ya da arka planda gider
  // (staleTime ayarına göre; şimdilik ayrıntısına girmiyoruz).

  // ===================================================================
  //  4. placeholderData: keepPreviousData
  // ===================================================================
  // Bu olmadan: sayfa 2'ye basınca ["sehirler", 2] için veri yok →
  // isPending true → liste kaybolur, "yükleniyor" çıkar, ekran zıplar.
  // Bununla: yeni veri gelene kadar eski sayfa ekranda kalır.
  // sorgu.isPlaceholderData true olur, onu soluk göstermek için kullanıyoruz.
  // (Dünkü bonus görev tek satır oldu.)

  // "Sonraki"ye basınca sırayla:
  //   setSayfa(2) → render → queryKey ["sehirler", 2] oldu, cache'te yok
  //   → queryFn çalışır, istek gider → bu arada eski liste soluk görünür
  //   → veri gelir, cache'e yazılır → render, yeni liste

  if (sorgu.isPending) return <p className="yukleniyor">Yükleniyor...</p>;
  if (sorgu.isError) return <p className="hatali">Hata: {sorgu.error.message}</p>;

  const veri = sorgu.data; // buraya gelindiyse data kesin var (TS de biliyor)

  return (
    <div className="kutu" style={{ opacity: sorgu.isPlaceholderData ? 0.5 : 1 }}>
      <ul>
        {veri.sehirler.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <div className="sayfalama">
        <button disabled={sayfa <= 1} onClick={() => setSayfa(sayfa - 1)}>
          ‹ Önceki
        </button>
        <span>
          Sayfa {sayfa} / {veri.toplamSayfa}
        </span>
        <button disabled={sayfa >= veri.toplamSayfa} onClick={() => setSayfa(sayfa + 1)}>
          Sonraki ›
        </button>
      </div>
    </div>
  );
}

// ===================================================================
//  5. Dünkü soru: neden [sorgu] değil de [sayfa, boyut, arama]?
// ===================================================================
// useEffect dependency'leri === ile karşılaştırır. Magaza her render'da
// useUrunler({ ... }) ile YENİ bir nesne verir. { a: 1 } === { a: 1 } → false.
// Yani effect her render'da çalışırdı → istek → setSonuc → render → yeni nesne
// → effect → ... sonsuz döngü.
//
// queryKey ise İÇERİĞE bakar. ["urunler", { sayfa: 1 }] ile ["urunler", { sayfa: 1 }]
// TanStack için aynı key. O yüzden queryKey'e nesne koymak sorun değil.

// ===================================================================
//  6. Dünkü elle yazılan hook ↔ useQuery
// ===================================================================
//   useState sonuc / yukleniyor / hata  →  data / isPending / error
//   useEffect(..., [denemeNo, sayfa, boyut, arama])  →  queryKey
//   new AbortController() + cleanup     →  queryFn'e gelen signal
//   denemeNo + tekrarDene               →  refetch
//   (yoktu)                             →  cache, retry, keepPreviousData

// ---------------------------------------------------------------------
//  KENDİN DENE (F12 → Console açık, her istek orada yazıyor):
//  1) Sayfa 1 → 2 → 3 → 2 → 1. Console'da kaç istek var? Hangileri tekrar gitmedi?
// denedim her istek için bir console çıktısı görüyorum yani 5 istek atıldı
//  2) Sayfa değişirken liste ne oluyor? placeholderData satırını sil, tekrar dene.
//     (Sonra geri koy.)
// place holder çıkarınca ekranda bekleme efekti oluyordu o kalktı geri ekleyince geri geldi
//  3) sehirleriGetir'deki HATA_VER'i true yap, sayfayı yenile. Hata hemen mi çıktı?
//     Console'da kaç istek var? (İpucu: retry, varsayılan 3 kez dener.)
// evet 3 kere denedi ve Hata: Sunucu 500 döndü yazdı
// ---------------------------------------------------------------------
// sorular ile ilgili feedback: bu soruların beni geliştirecek soruları olmadığını düşünüyorum..
// =====================================================================
//  Sahte sunucu (okuman gerekmiyor)
// =====================================================================

const HATA_VER = false;

const SEHIRLER = [
  "Adana", "Ankara", "Antalya", "Aydın", "Balıkesir", "Bursa", "Denizli", "Diyarbakır",
  "Edirne", "Erzurum", "Eskişehir", "Gaziantep", "Hatay", "İstanbul", "İzmir", "Kayseri",
  "Kocaeli", "Konya", "Malatya", "Mersin", "Samsun", "Trabzon", "Van",
];

interface SehirSayfasi {
  sehirler: string[];
  toplamSayfa: number;
}

async function sehirleriGetir(sayfa: number, boyut: number, signal: AbortSignal): Promise<SehirSayfasi> {
  console.log(`[01] istek: sayfa=${sayfa}`);
  await new Promise((r) => setTimeout(r, 500));
  if (signal.aborted) throw new Error("iptal");
  if (HATA_VER) throw new Error("Sunucu 500 döndü");

  const baslangic = (sayfa - 1) * boyut;
  return {
    sehirler: SEHIRLER.slice(baslangic, baslangic + boyut),
    toplamSayfa: Math.ceil(SEHIRLER.length / boyut),
  };
}
