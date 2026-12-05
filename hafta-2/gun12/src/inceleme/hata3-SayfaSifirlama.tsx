// HATA AVI 3 (~10 dk)
//
// Dünün konusu. Arama değişince sayfayı 1'e almak için effect kullanılmış.
// Sonuç doğru görünüyor: arama yapınca 1. sayfaya dönülüyor. Ama bir şey fazla.

import { useEffect, useState } from "react";
import { useUrunler } from "../alistirma/useUrunler";

export function MagazaHata3() {
  const [arama, setArama] = useState("");
  const [sayfa, setSayfa] = useState(1);
  const { urunler } = useUrunler({ sayfa, boyut: 3, arama });

  useEffect(() => {
    setSayfa(1);
  }, [arama]);

  return (
    <>
      <input value={arama} onChange={(e) => setArama(e.target.value)} />
      <button onClick={() => setSayfa(sayfa + 1)}>Sonraki</button>
      <ul>
        {urunler.map((u) => (
          <li key={u.id}>{u.ad}</li>
        ))}
      </ul>
    </>
  );
}

// 1) 2. sayfadayken "k" yazıldı. Sırayla kaç render olur, backend'e hangi
//    istekler gider? (İpucu: effect render'dan SONRA çalışır.)
// Cevap: bilmiyorum
//
// 2) Kullanıcı ekranda bir an ne görebilir?
// Cevap: bilmiyorum
//
// 3) Düzeltme: Gün 11'de nasıl yapmıştın?
// Cevap: setArama(yeni) vermiştik burda veirlmemiş
//
// 4) Cevapları yazdıktan SONRA `npm run lint` çalıştır. Bu dosya için ne diyor?
//    Lint uyarıları da bir inceleme aracı: AI'nın kodunu kontrol ederken ilk iş.
// Cevap:
