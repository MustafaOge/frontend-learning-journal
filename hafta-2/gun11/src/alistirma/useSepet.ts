// Gün 10'daki bonus çözümün.
// GÖREV 3: yeni kalem eklerken ad ve fiyatı da yaz (adımlar Magaza.tsx'te).

import { useState } from "react";
import type { SepetKalemi } from "./sepet";
import type { Urun } from "./urunler";


export function useSepet() {
    // Gecikmeli değer ayrı bir state. Başta normal değerle aynı.

    const [sepet, setSepet] = useState<SepetKalemi[]>([]);

    function sepeteUrunEkle(urun: Urun) {
        setSepet((oncekiSepet) => {
            const mevcutKalem = oncekiSepet.find((kalem) => kalem.urunId === urun.id);
            const sepettekiAdet = mevcutKalem?.adet ?? 0;

            if (sepettekiAdet >= urun.stok) {
                return oncekiSepet;  // stok doldu, hiçbir şey değişmesin
            }

            if (mevcutKalem) {
                return oncekiSepet.map((kalem) =>
                    kalem.urunId === urun.id ? { ...kalem, adet: kalem.adet + 1 } : kalem
                );
            }
            return [...oncekiSepet, { urunId: urun.id, ad: urun.ad, fiyat: urun.fiyat, adet: 1 }];
        });
    }

    function sepettenCikar(urunId: number) {
        setSepet((oncekiSepet) => {
            return oncekiSepet.map((kalem) =>
                kalem.urunId === urunId ? { ...kalem, adet: kalem.adet - 1 } : kalem
            ).filter((s) => s.adet > 0);
        });
    }

    return { sepeteUrunEkle, sepettenCikar, sepet };
}

