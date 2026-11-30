# Gün 7: Mağazayı parçalara bölmek

Haftanın son günü. Yeni konu yok. Gün 5'teki Magaza'yı `SearchBar`, `Cart` ve
`ProductList` olarak ayırıyoruz ve sepetten çıkarmayı ekliyoruz.
Bu sepet, 3. haftada sipariş oluşturma ekranına dönüşecek.

## Çalıştırma

```bash
cd gun7
npm run dev      # http://localhost:5173
npm run build    # tip kontrolü
npm run lint
```

## Neden bölüyoruz?

Magaza şu an her şeyi tek başına yapıyor: arama, liste ve sepet. Bölünce:
- Her dosya tek bir işi yapar, okuması kolaylaşır.
- Bir hata olduğunda nereye bakacağını bilirsin (sepet bozuksa → `Cart.tsx`).
- Parçaları başka ekranlarda tekrar kullanabilirsin (sipariş ekranında `Cart` gibi).

**Bölmenin tek kuralı:** State'ler Magaza'da kalır. Parçalar veriyi prop olarak alır,
değişiklikleri callback ile Magaza'ya bildirir. (Gün 6'da Harcama'da yaptığının aynısı)

## Görevler

1. [src/alistirma/SearchBar.tsx](src/alistirma/SearchBar.tsx): arama kutusunu ayır
2. [src/alistirma/Cart.tsx](src/alistirma/Cart.tsx): sepeti ayır
3. [src/alistirma/Magaza.tsx](src/alistirma/Magaza.tsx): sepetten çıkarma

Her görevden sonra ekranda dene. Uygulama aynı şekilde çalışmaya devam etmeli.
