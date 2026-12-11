# Gün 17: Ürün ekleme formu

Gün sonunda `/urunler/yeni` adresinde bir form olacak. Kaydedince ürün veritabanına yazılacak,
liste kendiliğinden güncellenecek. Düzenleme formu ve backend hatasını ilgili alanın altında
gösterme yarına (Gün 18) kalıyor.

## Başlamadan önce (5 dk)

1. `feat/urun-detay` branch'i main'de değilse önce merge et. Sonra main'den yeni branch aç:
   `git checkout -b feat/urun-ekle`
2. `main.tsx`'te `<App />`'ten sonra fazladan bir `/` kalmış. JSX bunu metin sayar ve her sayfanın
   altına `/` yazar. Sil.
3. `web/` içinde: `npm install react-hook-form zod @hookform/resolvers`

## 1. Brifing (~15 dk)

| Frontend | ASP.NET Core |
|---|---|
| `zod` schema | DTO üzerindeki `[Required]`, `[Range]` |
| `useForm` + `zodResolver` | model binding + `ModelState` |
| `errors.name.message` | `ModelState["Name"]` hatası |
| `useMutation` | POST / PUT / DELETE isteği |
| `invalidateQueries` | kayıttan sonra cache'i temizlemek |

### zod + react-hook-form

zod kuralları tutar, react-hook-form input'ları toplar ve submit'te kuralları çalıştırır.
Her input için ayrı `useState` yazmazsın. Başka bir formdan örnek:

```tsx
const schema = z.object({
  city: z.string().trim().min(1, 'Şehir zorunlu'),
  age: z.number('Yaş bir sayı olmalı').min(18, 'En az 18 olmalı'),
})
type FormValues = z.infer<typeof schema> // tipi elle yazmıyoruz, schema'dan geliyor

const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
  resolver: zodResolver(schema), // import: '@hookform/resolvers/zod'
})

<form onSubmit={handleSubmit(onSubmit)}>
  <input {...register('city')} />
  {errors.city && <p>{errors.city.message}</p>}

  <input type="number" {...register('age', { valueAsNumber: true })} />
</form>
```

`handleSubmit`, kurallar geçerse senin `onSubmit(values)` fonksiyonunu çağırır. Geçmezse çağırmaz,
`errors`'ı doldurur. Yani `onSubmit`'e gelen veri her zaman geçerlidir.

**Bir tuzak:** Input değeri `type="number"` olsa bile **string** gelir. `valueAsNumber: true`
yazmazsan doğru fiyat girsen de "sayı olmalı" hatası görürsün.

### `useMutation`

`useQuery` veri okur ve component açılınca kendisi çalışır. `useMutation` veri değiştirir ve **sen
`mutate(values)` deyince** çalışır.

Kayıttan sonra cache'teki liste eskimiş olur. `invalidateQueries({ queryKey: ['products'] })`,
key'i `'products'` ile başlayan **bütün** sorguları eskimiş sayar: liste de, detaylar da.

### Frontend'de validation varsa backend'dekine gerek var mı?

Var. Frontend validation kullanıcıya hızlı cevap içindir, atlatılabilir (Scalar'dan istek atmak
yeter). Veriyi koruyan backend'dir.

## 2. Sen yaz (~60 dk)

**AI'ya kod yazdırma.** Takılırsan bana sor, ipucu veririm. Yeni dosyaların hepsi
`web/src/features/products/` içinde.

### Adım 1: Schema (10 dk)

**Dosya:** `productSchema.ts`. İki şey export eder: `productSchema` ve `ProductFormValues` tipi.

| Alan | Kural | Nereden geliyor |
|---|---|---|
| `name` | boş olamaz, en fazla 150 karakter | `AppDbContext` `HasMaxLength(150)` |
| `sku` | boş olamaz, en fazla 50 karakter | `AppDbContext` `HasMaxLength(50)` |
| `price` | sayı, en az 1 | DTO `[Range]` |
| `stockQuantity` | tam sayı, en az 0 | DTO `[Range]` |

Her kurala Türkçe mesaj yaz. Uzunluk kuralları DTO'da yok, sadece veritabanında var. Bu yüzden
kontrol etmezsen uzun bir SKU 400 değil **500** döndürür.

**Ekranda:** değişiklik yok. **Kontrol:** `ProductFormValues`'un üzerine gelince dört alan görünüyor,
`price` ve `stockQuantity` `number`.

### Adım 2: `useCreateProduct` hook'u (15 dk)

| | |
|---|---|
| **Dosya** | `useCreateProduct.ts` |
| **Fonksiyon** | `export function useCreateProduct()` |
| **Döndürdüğü** | `useMutation({ mutationFn, onSuccess })` |
| **`mutationFn`** | `ProductFormValues` alır, isteği atar |
| **İstek** | `api.POST('/api/Product/CreateProduct', { body: values })` |
| **`onSuccess`** | `['products']` key'ini invalidate eder (`useQueryClient()` ile) |

| Backend cevabı | `mutationFn` ne yapar |
|---|---|
| 201 | bir şey döndürmesi gerekmez |
| 409 (aynı SKU var) | `throw new Error('Bu SKU zaten kayıtlı')` |
| diğer | `throw new Error(...)`, mesajda HTTP kodu olsun |

Kalıp `useProduct.ts` ile aynı: `openapi-fetch` hata fırlatmaz, `response.status`'a sen bakarsın.

**Ekranda:** değişiklik yok. **Kontrol:** `npx tsc -b` hatasız.

### Adım 3: Form, henüz istek atmadan (20 dk)

**Dosya:** `ProductCreate.tsx`, `export function ProductCreate()`.

- `App.tsx`'e `/urunler/yeni` route'unu ekle. `/urunler/:id` ile çakışmaz: ASP.NET'teki gibi sabit
  yol, parametreli yoldan önce gelir.
- Dört alan: her birinde `<label>`, `<input>` ve altında hata mesajı.
- Fiyat input'una `step="0.01"` ver, yoksa tarayıcı `19.90`'ı kabul etmez.
- `onSubmit` şimdilik sadece `console.log(values)` yapsın.

**Kontrol:** Boş formu gönderince dört hata mesajı da çıkıyor ve Console'a bir şey yazılmıyor. Doğru
doldurunca Console'da `price: 19.9` görünüyor, `"19.9"` değil.

### Adım 4: Formu backend'e bağla (10 dk)

`console.log` yerine `useCreateProduct`'ın `mutate`'ini çağır.

| Durum | Ekranda |
|---|---|
| istek sürüyor (`isPending`) | buton `disabled`, yazısı "Kaydediliyor..." |
| başarılı | listeye (`/`) gider: `useNavigate()` |
| hata (`isError`) | formda `error.message` görünür, **yazılanlar silinmez** |

İpucu: `mutate(values, { onSuccess: ... })` ikinci parametre alır. Invalidate hook'ta (her
kullanan ister), yönlendirme component'te (sadece bu sayfa ister).

### Adım 5: Üst menü (5 dk)

`App.tsx`'te `<Routes>`'u bir `<main>` içine al. `<Routes>`'un üstüne iki link koy: "Ürünler" (`/`) ve
"Yeni ürün" (`/urunler/yeni`). Böylece ikisi de her sayfada görünür, liste boşken bile.

### Bitti sayılması için

- [ ] Yeni ürün kaydedince listeye dönüyor, F5 atmadan "Toplam N ürün" bir artıyor
- [ ] Aynı SKU ile tekrar kaydedince "Bu SKU zaten kayıtlı" çıkıyor, form dolu kalıyor
- [ ] Geçersiz formda Network sekmesinde **istek yok**
- [ ] Backend kapalıyken kaydedince hata mesajı görünüyor, buton tekrar tıklanabiliyor
- [ ] `npm run build` temiz, `npm run lint` yeni uyarı vermiyor (`button.tsx` uyarısı eskiden var)

**Not:** Liste ilk 12 ürünü eski → yeni sırasıyla gösteriyor. 12'den fazla ürünün varsa yeni ürün
ekranda **görünmez**, sadece toplam artar. Bu senin hatan değil, sayfalama henüz yok.

## 3. AI rötuşu (~15 dk)

Çalışan `ProductCreate.tsx`'i ve `App.tsx`'teki menüyü AI'ya ver: *"shadcn Input, Label, Button ve
Tailwind ile güzelleştir. Schema'ya, hook'a, `register` çağrılarına ve `onSubmit`'e dokunma."*
Sonra `git diff`'e bak, özellikle `valueAsNumber` yerinde mi?

## 4. Review (~30 dk)

Bana "bitti" de, PR gibi inceleyeyim. 1-2 şeyi sen düzelt, iki repoda commit et.
