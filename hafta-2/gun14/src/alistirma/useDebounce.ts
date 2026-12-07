// Gün 10'daki çözümün. Bugün bu dosyada görev yok.
// Bugün asıl işini yapıyor: arama backend'e gidiyor, her tuşta istek atılmasın.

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

