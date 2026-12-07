// 01 - Flexbox, Grid, Responsive
//
// Mağazada üçü de zaten var, sadece hiç bakmadık:
//   - flex: elemanları TEK yönde dizer (satır ya da sütun). Sayfalama butonları.
//   - grid: elemanları SATIR + SÜTUN olarak dizer. Ürün kartları.
//   - media query: "ekran şu genişlikten darsa şu kuralları kullan". Responsive.
//
// Bu dosyada butonlara basıp ne değiştiğini gör. Her örneğin altında o an
// uygulanan CSS yazıyor. index.css'teki gerçek kurallarla aynı dil.
//
// Not: React'te inline style camelCase yazılır: CSS'teki justify-content,
// style={{ justifyContent: ... }} olur. Değer aynı.

import { useState } from "react";

export default function FlexGrid() {
  return (
    <>
      <FlexOrnegi />
      <GridOrnegi />
      <MedyaOrnegi />
    </>
  );
}

// ===================================================================
//  1. Flexbox: tek yönde dizmek
// ===================================================================
// display: flex verilen kutunun ÇOCUKLARI yan yana dizilir.
//   flex-direction  → hangi yönde: row (yan yana) / column (alt alta)
//   justify-content → o yönde nasıl dağılsın: başta / ortada / aralara boşluk
//   align-items     → diğer yönde nasıl hizalansın
//   gap             → aralarındaki boşluk
//
// Mağazada: .sayfalama ve .satir (index.css). "‹ Önceki  Sayfa 1/3  Sonraki ›"
// yan yana duruyorsa sebebi display: flex.

const JUSTIFY = ["flex-start", "center", "space-between"] as const;
const YON = ["row", "column"] as const;

function FlexOrnegi() {
  const [justify, setJustify] = useState<(typeof JUSTIFY)[number]>("flex-start");
  const [yon, setYon] = useState<(typeof YON)[number]>("row");

  return (
    <div className="kart ornek">
      <strong>1. Flexbox</strong>
      <div className="satir">
        <span className="soluk">justify-content:</span>
        {JUSTIFY.map((j) => (
          <button key={j} disabled={j === justify} onClick={() => setJustify(j)}>{j}</button>
        ))}
      </div>
      <div className="satir">
        <span className="soluk">flex-direction:</span>
        {YON.map((y) => (
          <button key={y} disabled={y === yon} onClick={() => setYon(y)}>{y}</button>
        ))}
      </div>

      <div className="sahne" style={{ display: "flex", flexDirection: yon, justifyContent: justify, gap: 8, minHeight: 140 }}>
        <div className="blok">A</div>
        <div className="blok">B</div>
        <div className="blok">C</div>
      </div>

      <pre className="json">{`display: flex;
flex-direction: ${yon};
justify-content: ${justify};
gap: 8px;`}</pre>
      {/* Dikkat: column'a geçince justify-content artık DİKEY çalışır.
          justify = "ana yön", hangi yön olduğunu flex-direction belirler. */}
    </div>
  );
}

// ===================================================================
//  2. Grid: satır + sütun
// ===================================================================
// Ürün listesindeki kural (index.css, .urun-listesi):
//
//   grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
//
// Türkçesi: "Her sütun EN AZ 200px olsun, kalan yeri eşit paylaşsınlar (1fr).
// Yan yana kaç tane sığıyorsa o kadar sütun aç (auto-fill)."
// Yani sütun sayısını sen söylemiyorsun, genişlik belirliyor. Media query yazmadan
// geniş ekranda 4 sütun, telefonda 1 sütun olmasının sebebi bu.
//
// Karşılaştırma için "repeat(3, 1fr)": her zaman 3 sütun, ekran ne olursa olsun.

const SUTUN_KURALI = ["repeat(auto-fill, minmax(200px, 1fr))", "repeat(3, 1fr)"] as const;

function GridOrnegi() {
  const [kural, setKural] = useState<(typeof SUTUN_KURALI)[number]>(SUTUN_KURALI[0]);
  const [dar, setDar] = useState(false);

  return (
    <div className="kart ornek">
      <strong>2. Grid</strong>
      <div className="satir">
        <span className="soluk">grid-template-columns:</span>
        {SUTUN_KURALI.map((k) => (
          <button key={k} disabled={k === kural} onClick={() => setKural(k)}>{k}</button>
        ))}
      </div>
      <div className="satir">
        <span className="soluk">Kutu genişliği:</span>
        <button disabled={!dar} onClick={() => setDar(false)}>geniş</button>
        <button disabled={dar} onClick={() => setDar(true)}>telefon (320px)</button>
      </div>

      <div className="sahne" style={{ display: "grid", gridTemplateColumns: kural, gap: 8, maxWidth: dar ? 320 : "none" }}>
        {["Klavye", "Mouse", "Monitör", "Kulaklık", "Webcam", "Mikrofon"].map((ad) => (
          <div key={ad} className="blok">{ad}</div>
        ))}
      </div>

      <pre className="json">{`display: grid;
grid-template-columns: ${kural};
gap: 8px;`}</pre>
      {/* Telefon + repeat(3, 1fr): 3 sütun zorla sığdırılıyor, kutular eziliyor.
          Telefon + auto-fill: 200px'lik 2 sütun sığmıyor, 1 sütuna düşüyor. */}
    </div>
  );
}

// ===================================================================
//  3. Media query: ekran genişliğine göre kural
// ===================================================================
// Bazen "kendiliğinden sığsın" yetmez, açıkça "dar ekranda şöyle olsun" dersin:
//
//   .medya-ornek { flex-direction: row; }
//   @media (max-width: 600px) {
//     .medya-ornek { flex-direction: column; }   ← 600px ve altında bu kazanır
//   }
//
// Bunu butonla değiştiremezsin, ekran genişliğine bağlı. Denemek için:
//   F12 → Ctrl+Shift+M (cihaz görünümü) → genişliği 600'ün altına çek.
// Kural index.css'in sonunda.

function MedyaOrnegi() {
  return (
    <div className="kart ornek">
      <strong>3. Media query</strong>
      <p className="soluk">Geniş ekranda yan yana, 600px altında alt alta.</p>
      <div className="sahne medya-ornek">
        <div className="blok">Ürünler</div>
        <div className="blok">Sepet</div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
//  KENDİN DENE
//  1) Flex'te column'a geç, sonra justify-content'i değiştir. Neden artık
//     yukarı-aşağı oynuyor?
//    justify-content her zaman ana eksen (main axis) boyunca hizalama yapar; flex-direction: column yaptığımızda ana eksen dikey hale geldiği için artık öğeleri yukarı–aşağı hareket ettirir.

//  2) Grid'de "telefon"a geç, iki kuralı karşılaştır. Mağaza hangisini
//     kullanıyor, neden?
//    Mağaza . Media query kullanır ekran ölçüsüne göre çizer

//  3) F12'de Elements sekmesinde .urun-listesi'nin yanında "grid", .sayfalama'nın
//     yanında "flex" diye küçük bir rozet var. Tıkla: çizgiler ekranda görünür.
//     CSS'i okurken en çok işine yarayacak araç bu.
// ---------------------------------------------------------------------
