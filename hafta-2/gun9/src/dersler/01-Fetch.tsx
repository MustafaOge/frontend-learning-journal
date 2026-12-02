// 01 - fetch: tarayıcının HttpClient'ı
//
// Dün mock API kullandık: setTimeout ile bekleyip sabit dizi döndüren bir Promise.
// Bugün gerçek backend'e (OrderInventory) gidiyoruz. Araç: fetch.
//
// Bu dosyada useEffect YOK. İstekler butona basınca gidiyor, yani olayda
// (Gün 8, kural 8). Önce fetch'in kendisini tanıyalım, effect'e 02'de koyacağız.
//
// Backend çalışıyor olmalı (README → "Backend'i hazırla").

import { useState } from "react";

// =====================================================================
//  ADIM 1: fetch iki adımda cevap verir
// =====================================================================
//
//   const res = await fetch("/api/Product/1");   // 1) Response: status + header'lar
//   const veri = await res.json();               // 2) gövdeyi oku ve JSON'dan çevir
//
// C# karşılığı:
//   var res  = await http.GetAsync("/api/Product/1");            // HttpResponseMessage
//   var veri = await res.Content.ReadFromJsonAsync<ProductDto>();
//
// İki ayrı await var çünkü header'lar önce gelir, gövde sonra. Büyük bir dosyada
// status'e bakıp gövdeyi hiç okumamaya karar verebilirsin.

// =====================================================================
//  ADIM 2: 404 ve 500 HATA FIRLATMAZ
// =====================================================================
//
// C#'taki GetAsync gibi: sunucu cevap verdiyse fetch başarılıdır, status ne olursa
// olsun. Kontrol senin işin:
//
//   res.ok       → status 200-299 mu?   (C#: IsSuccessStatusCode)
//   res.status   → 200, 404, 500...     (C#: StatusCode)
//
// fetch sadece cevap HİÇ gelmezse hata fırlatır: ağ yok, adres yok, CORS engeli.
// (TypeError: Failed to fetch)

// =====================================================================
//  ADIM 3: CORS ve proxy
// =====================================================================
//
// Sayfa http://localhost:5173'te, backend http://localhost:5271'de. Port farklı
// olduğu için tarayıcı bunlara "farklı origin" der. Farklı origin'e giden isteğin
// cevabını, backend "bu origin'e izin veriyorum" demedikçe (CORS header'ı)
// JavaScript'e GÖSTERMEZ. OrderInventory'de AddCors yok, yani engellenir.
//
// İki çözüm:
//   a) Backend'e CORS ekle: builder.Services.AddCors(...) + app.UseCors(...)
//      Gerçek deploy'da (farklı domain'ler) bu gerekir. 4. haftada.
//   b) Geliştirirken proxy: vite.config.ts'e bak. Tarayıcı "/api/Product/1"
//      ister, yani KENDİ origin'ine (5173). Vite isteği arkada 5271'e iletir.
//      Tarayıcı açısından tek origin var, CORS sorunu yok.
//
// Bu yüzden kodda adres "/api/..." diye başlıyor, "http://localhost:5271/..." değil.

// =====================================================================
//  Deneme tahtası
// =====================================================================

interface Sonuc {
  url: string;
  ok: boolean;
  status: number;
  govde: string;
}

export default function Fetch() {
  const [sonuc, setSonuc] = useState<Sonuc | null>(null);
  const [agHatasi, setAgHatasi] = useState<string | null>(null);
  const [bekliyor, setBekliyor] = useState(false);

  async function istekAt(url: string) {
    setBekliyor(true);
    setSonuc(null);
    setAgHatasi(null);

    try {
      const res = await fetch(url);
      console.log(res)
      // Gövdeyi json() yerine text() ile okuyoruz: amaç ham cevabı görmek.
      // (Hata cevapları her zaman JSON olmayabilir, json() o zaman patlar.)
      const govde = await res.text();
      console.log(govde)
      setSonuc({ url, ok: res.ok, status: res.status, govde });
    } catch (e) {
      // Buraya sadece cevap HİÇ gelmediyse düşeriz.
      setAgHatasi(e instanceof Error ? `${e.name}: ${e.message}` : String(e));
    } finally {
      setBekliyor(false);
    }
  }

  return (
    <>
      <h2>01 - fetch</h2>
      <div className="satir">
        <button onClick={() => istekAt("/api/Product/GetAllProducts?PageSize=3")}>
          İlk 3 ürün
        </button>
        <button onClick={() => istekAt("/api/Product/99999")}>Olmayan ürün</button>
        <button onClick={() => istekAt("/api/Product/abc")}>Yanlış adres</button>
        <button onClick={() => istekAt("http://localhost:5271/api/Product/GetAllProducts")}>
          Proxy'siz (doğrudan 5271)
        </button>
      </div>

      <div className="kutu">
        {bekliyor && <p className="yukleniyor">İstek gidiyor...</p>}

        {sonuc && (
          <>
            <p>
              <code>GET {sonuc.url}</code>
              <br />
              status: <strong>{sonuc.status}</strong>, ok:{" "}
              <strong className={sonuc.ok ? "basarili" : "hatali"}>{String(sonuc.ok)}</strong>
            </p>
            <pre className="json">{sonuc.govde || "(boş gövde)"}</pre>
          </>
        )}

        {agHatasi && (
          <p className="hatali">
            fetch hata fırlattı: <code>{agHatasi}</code>
          </p>
        )}

        {!bekliyor && !sonuc && !agHatasi && <p className="soluk">Bir butona bas.</p>}
      </div>
    </>
  );
}

// ---------------------------------------------------------------------
//  KENDİN DENE (F12 → Network sekmesi açık olsun):
//  1) Dört butona sırayla bas. Hangileri catch'e düştü, hangileri düşmedi?
//     "Olmayan ürün" 404 döndü ama catch'e düşmedi. Neden?
//  Çünkü ürün dönmesede istek başarılı oldu.
//  2) "Proxy'siz" butonunda Console'da ne yazıyor? Network sekmesinde istek
//     gitmiş mi, backend cevap vermiş mi? Cevap geldiyse neden göremiyoruz?
//  has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. yazıyor sebebi CORS ihlal ediyor front end projesinin port adresini be bildirmedik.
//  3) Backend'i durdur (Ctrl+C), "İlk 3 ürün"e bas. Status kaç? Bu cevabı kim
//     verdi, backend mi? (İpucu: aradaki proxy.)
// istekler pending durumda kaldı
//  4) "Olmayan ürün" ile "Yanlış adres"in gövdelerini karşılaştır. İkisi de 404
//     ama gövdeleri farklı. Hangisini controller'daki kod yazdı, hangisini
//     ASP.NET kendisi? Ekranda kullanıcıya hata göstereceksen buna güvenebilir misin?
// ---------------------------------------------------------------------
// ?