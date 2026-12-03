// GÖREV 3: useDebounce (~20 dk)
//
// 02-UseDebounce.tsx'teki hook'u buraya yaz ve export et:
//
//   export function useDebounce(deger: string, gecikmeMs: number): string { ... }
//
// Kopyalamak serbest. Ama kopyalarken her satırın yorumunu bir kez oku:
// hangi satır zamanlayıcıyı kuruyor, hangisi iptal ediyor?
//
// Import'u unutma: useEffect ve useState react'tan geliyor.

import { useEffect, useState } from "react";


export function useDebounce(deger: string, gecikmeMs: number): string {
    // Gecikmeli değer ayrı bir state. Başta normal değerle aynı.
    const [gecikmeli, setGecikmeli] = useState(deger);

    useEffect(() => {
        // deger her değiştiğinde: "gecikmeMs sonra gecikmeli'yi güncelle" diye kur.
        const zamanlayici = setTimeout(() => setGecikmeli(deger), gecikmeMs);

        // deger süre dolmadan TEKRAR değişirse React önce bu cleanup'ı çalıştırır:
        // eski zamanlayıcı iptal olur, yenisi kurulur. Yani sayaç baştan başlar.
        return () => clearTimeout(zamanlayici);
    }, [deger, gecikmeMs]);

    return gecikmeli;
}

