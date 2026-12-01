// GÖREV 4: Kampanya geri sayımı (setInterval + cleanup)
//
// Mağazanın üstünde "Kampanyanın bitmesine 30 sn" yazan bir kutu.
// Her saniye 1 azalsın. 0 olunca "Kampanya bitti" yazsın ve sayım dursun.
//
// 1. kalan state'i hazır. Bir useEffect yaz:
//      - setInterval ile her saniye kalan 1 azalsın
//      - Cleanup'ta clearInterval (03-Cleanup'taki Saat'e bak)
// 2. Ekranda saniye 2'şer azalıyorsa cleanup'ı unuttun (StrictMode).
// 3. 0'a gelince dursun. İki yol var, birini seç:
//      a) Updater'da sınırla: setKalan((k) => Math.max(k - 1, 0))
//         Basit, ama timer 0'da da arkada çalışmaya devam eder.
//      b) Effect'i kalan'a bağla ve kalan 0 ise hiç timer açma:
//           useEffect(() => {
//             if (kalan === 0) return;
//             ...
//           }, [kalan]);
//         Bu sefer her saniye timer kapanıp yenisi açılır. Konsola log
//         koyup gör. (setInterval yerine setTimeout da olur, neden?)
// 4. Magaza'da <Cart />'ın üstüne <Kampanya /> koy.
//
// Bonus: "Kampanyayı gizle" butonu ekle (Magaza'da). Gizleyince konsolda
// timer'ın durduğunu bir console.log ile kanıtla.

import { useState } from "react";

const KAMPANYA_SURESI_SN = 30;

export default function Kampanya() {
  const [kalan] = useState(KAMPANYA_SURESI_SN); // GÖREV 4'te setKalan'ı da al

  return (
    <div className="kampanya">
      {kalan > 0 ? (
        <>
          Kampanyanın bitmesine <strong>{kalan} sn</strong>
        </>
      ) : (
        <>Kampanya bitti</>
      )}
    </div>
  );
}
