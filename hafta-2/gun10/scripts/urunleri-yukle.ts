// Backend'e örnek ürünleri ekler. Bir kez çalıştırman yeterli.
//
//   npm run urunleri-yukle
//
// Ürünler Gün 2'den beri kullandığımız liste. Backend'de kategori ve etiket yok,
// onun yerine SKU var. SKU'su zaten kayıtlı olan ürün 409 döner ve atlanır, yani
// script'i ikinci kez çalıştırmak zarar vermez.
//
// Bu dosya tarayıcıda değil Node'da çalışıyor: CORS yok, proxy gerekmez,
// doğrudan backend'in adresine gidiyoruz.

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:5271";

const urunler = [
  { name: "Klavye", sku: "AKS-001", price: 750, stockQuantity: 12 },
  { name: "Mouse", sku: "AKS-002", price: 350, stockQuantity: 0 },
  { name: "Monitör", sku: "EKR-001", price: 6200, stockQuantity: 4 },
  { name: "Laptop", sku: "BLG-001", price: 32000, stockQuantity: 2 },
  { name: "Kulaklık", sku: "AKS-003", price: 1200, stockQuantity: 7 },
  { name: "Tablet", sku: "BLG-002", price: 14500, stockQuantity: 0 },
  { name: "Webcam", sku: "AKS-004", price: 1800, stockQuantity: 9 },
  { name: "Projeksiyon", sku: "EKR-002", price: 21000, stockQuantity: 1 },
];

for (const urun of urunler) {
  let res: Response;
  try {
    res = await fetch(`${BACKEND_URL}/api/Product/CreateProduct`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(urun),
    });
  } catch {
    // Cevap hiç gelmedi (01-Fetch.tsx, ADIM 2): backend kapalı ya da adres yanlış.
    console.error(`Backend'e ulaşılamadı: ${BACKEND_URL}. Çalışıyor mu?`);
    process.exit(1);
  }

  if (res.status === 201) {
    console.log(`eklendi:  ${urun.name}`);
  } else if (res.status === 409) {
    console.log(`zaten var: ${urun.name}`);
  } else {
    console.error(`HATA ${res.status}: ${urun.name}`, await res.text());
    process.exitCode = 1;
  }
}
