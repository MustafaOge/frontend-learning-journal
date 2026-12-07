# AI kodunu kontrol listesi

AI bir özelliği "bitti" dediğinde baktığım şeyler. Her gün yeni bir madde eklenebilir.
Hepsine her seferinde bakmak gerekmez; özelliğe uyanlara bak.

## Her seferinde

- [ ] **Ekranda çalışıyor mu?** Derlenmesi yetmez, tarayıcıda dene. (CSS ve mantık hataları sessizdir.)
- [ ] **`npm run build` ve `npm run lint` temiz mi?**
- [ ] **`git diff`:** İstemediğim dosyalara dokunmuş mu? Beklemediğim bir paket eklemiş mi?
- [ ] **Anlamadığım satır var mı?** Varsa sor. Anlamadığın kodu commit etme.

## Sunucudan veri okuyan ekranlar

- [ ] Yükleniyor, hata ve **boş liste** durumlarının üçü de ekranda düşünülmüş mü?
- [ ] Backend kapalıyken ne oluyor? (Gün 12)
- [ ] `queryKey` isteği etkileyen **her** değeri içeriyor mu? (Gün 12, kural 27)
- [ ] Tipler üretilen şemadan mı geliyor, yoksa AI DTO'yu elle mi yazmış? `any` var mı?

## Güvenlik

- [ ] Şifre, token, connection string koda yazılmış mı? (`.env` git'e girmemeli)

## Eklenenler

<!-- Yeni gün, yeni madde: "Gün NN: ..." -->
