// 01 - Query string: backend'e "hangi sayfa, kaç tane, ne arıyorsun" demek
//
// Şu an urunApi.ts şunu istiyor:  /api/Product/GetAllProducts?PageSize=100
// Yani "ilk 100 ürünü ver, gerisini ben filtrelerim". 8 üründe sorun yok.
// 10.000 üründe tarayıcıya 10.000 ürün gelir, arama da tarayıcıda yapılır. Kötü.
//
// Çözüm: işi backend'e bırakmak. Backend'in (OrderInventory) GetAllProducts'ı
// zaten üç parametre alıyor (GetAllProductsRequest.cs):
//
//   PageNumber  hangi sayfa (1'den başlar)          varsayılan 1
//   PageSize    sayfada kaç ürün (1-100 arası)      varsayılan 10
//   SearchName  isimde aranan metin (opsiyonel)
//
// Repository'de bunlar Where + Skip + Take oluyor:
//   .Skip((PageNumber - 1) * PageSize).Take(PageSize)
//
// Cevap PagedResult<ProductDto>. JSON'da şöyle görünür:
//   { items: [...], totalCount: 8, pageNumber: 2, pageSize: 3,
//     totalPages: 3, hasPreviousPage: true, hasNextPage: true }

import { useState } from "react";

// =====================================================================
//  ADIM 1: URL'yi elle birleştirmek (YAPMA)
// =====================================================================

function elleUrl(sayfa: number, arama: string) {
  return `/api/Product/GetAllProducts?PageNumber=${sayfa}&SearchName=${arama}`;
}

// arama = "kablo & adaptör" olursa URL şöyle olur:
//   ...?PageNumber=1&SearchName=kablo & adaptör
// "&" query string'de parametre ayırıcı. Backend SearchName'i "kablo " sanar,
// " adaptör" adında anlamsız ikinci bir parametre görür. Boşluk, #, ?, + da sorunlu.

// =====================================================================
//  ADIM 2: URLSearchParams (YAP)
// =====================================================================

// Tarayıcının hazır sınıfı. Özel karakterleri kendisi kodlar (encode).
// C#'taki QueryHelpers.AddQueryString'in karşılığı.
function dogruUrl(sayfa: number, boyut: number, arama: string) {
  const params = new URLSearchParams({
    PageNumber: String(sayfa), // değerler string olmalı, sayıyı String() ile çevir
    PageSize: String(boyut),
  });

  // Boş aramayı hiç göndermiyoruz. Backend'de SearchName zaten opsiyonel.
  if (arama.trim() !== "") {
    params.set("SearchName", arama.trim());
  }

  return `/api/Product/GetAllProducts?${params}`; // ${params} → toString() çağrılır
}

// =====================================================================
//  Deneme: URL'yi gör, isteği at
// =====================================================================

export default function QueryString() {
  const [sayfa, setSayfa] = useState(1);
  const [boyut, setBoyut] = useState(3);
  const [arama, setArama] = useState("");
  const [cevap, setCevap] = useState("");

  const url = dogruUrl(sayfa, boyut, arama);

  // Bu bir deneme, effect değil: sadece butona basınca istek atıyor.
  async function istekAt() {
    try {
      const res = await fetch(url);
      setCevap(res.ok ? JSON.stringify(await res.json(), null, 2) : `Sunucu ${res.status} döndü`);
    } catch {
      setCevap("Backend'e ulaşılamadı. Çalışıyor mu?");
    }
  }

  return (
    <>
      <h2>01 - Query string</h2>
      <div className="satir">
        <label>
          Sayfa{" "}
          <input type="number" min={1} value={sayfa} onChange={(e) => setSayfa(Number(e.target.value))} />
        </label>
        <label>
          Boyut{" "}
          <input type="number" min={1} value={boyut} onChange={(e) => setBoyut(Number(e.target.value))} />
        </label>
        <input type="search" placeholder="Ara..." value={arama} onChange={(e) => setArama(e.target.value)} />
        <button onClick={istekAt}>İsteği at</button>
      </div>

      <div className="kutu">
        <p>
          Elle: <code className="hatali">{elleUrl(sayfa, arama)}</code>
        </p>
        <p>
          URLSearchParams: <code className="basarili">{url}</code>
        </p>
      </div>

      {cevap && <pre className="json">{cevap}</pre>}
    </>
  );
}

// ---------------------------------------------------------------------
//  KENDİN DENE (backend açık olmalı):
//  1) Boyut 3, sayfa 1, 2, 3, 4. Her seferinde "İsteği at". items kaç tane geliyor?
//     4. sayfada ne oluyor? totalPages ve hasNextPage ne diyor?
// her seferinde 3 items geliyor son seferde gelmiyor
//
//  2) Arama kutusuna "kablo & adaptör" yaz. İki URL arasındaki fark ne?

// params ile verince sorun yok ama elle istek sonuna ekleyince backend ikinci parametreyi 
// yeni bir parametre olarak algılıyor
//
//  3) Aramaya "o" yaz. totalCount kaç oldu? (Backend sadece eşleşenleri sayıyor.)
// ---------------------------------------------------------------------
// total count 4 oldu 