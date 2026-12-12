# Gün 18: Ürün düzenleme formu + kontrol noktası

Gün sonunda ürün detayında bir "Düzenle" linki olacak. Tıklayınca form, ürünün mevcut bilgileriyle
dolu açılacak. Kaydedince detay sayfasına dönülecek ve yeni bilgiler görünecek.

Bugünün yarısı dünkü kalıbın tekrarı. **Önce dünkü dosyalarına bakarak kendin dene**, takılırsan sor.
Bugünün asıl ölçüsü bu.

## Başlamadan önce (10 dk)

1. Dünkü özellik main'de değil. `OrderInventory` klasöründe:
   ```bash
   git checkout main
   git merge feat/urun-ekle
   git push
   git checkout -b feat/urun-duzenle
   ```
2. Review'dan kalan iki düzeltme:
   - `useCreateProduct.ts`'teki `// mutate(5) deyince...` yorumunu sil.
   - `productSchema.ts`'teki hata mesajlarının hepsi büyük harfle başlasın.

## 1. Brifing (~15 dk)

### Ekleme ile düzenleme arasındaki iki fark

| | Ekleme (dün) | Düzenleme (bugün) |
|---|---|---|
| İstek | `POST`, body'de 4 alan | `PUT`, body'de **`id`** + 4 alan |
| Form açılınca | boş | ürünün mevcut bilgileriyle dolu |

### Body'ye `id` eklemek: spread (`...`)

Formdan gelen `values`'ta `id` yok. Backend'in `UpdateProductDto`'su ise `Id` istiyor:

```ts
const body = { id, ...values }
// { id: 5, name: 'Kalem', sku: 'KLM-1', price: 19.9, stockQuantity: 5 }
```

`...values`, "values'un bütün alanlarını buraya kopyala" demek. C#'ta yeni bir DTO oluşturup
alanları tek tek atamanın kısa yolu.

### Formu mevcut bilgilerle doldurmak: `defaultValues`

```tsx
useForm<FormValues>({
  resolver: zodResolver(schema),
  defaultValues: { city: 'Ankara', age: 30 }, // form bu değerlerle açılır
})
```

**Tuzak:** `defaultValues` sadece form **ilk çizildiğinde** okunur, C#'taki constructor gibi.
Ürün backend'den daha gelmeden form çizilirse boş açılır, veri sonradan gelse de dolmaz.

**Çözüm: iki component.** Dış component ürünü yükler, form sadece veri gelince çizilir:

```tsx
export function CustomerEdit() {           // 1. dış: yükle, bekle
  const { data, isPending } = useCustomer(5)
  if (isPending) return <p>Yükleniyor...</p>
  if (!data) return <p>Müşteri bulunamadı</p>
  return <CustomerEditForm customer={data} />  // veri kesin var
}

function CustomerEditForm({ customer }: { customer: Customer }) {  // 2. iç: form
  const { register, handleSubmit } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { city: customer.city, age: customer.age },
  })
  // ... dünkü form
}
```

`ProductDetail`'de yükleniyor, hata ve bulunamadı durumlarını zaten yazmıştın. Dış component aynısı.

## 2. Sen yaz (~60 dk)

**AI'ya kod yazdırma.** Takılırsan bana sor. Örnek alacağın dosyalar: `useCreateProduct.ts`,
`ProductCreate.tsx`, `productDetail.tsx`.

### Adım 1: Backend'de SKU kontrolü (15 dk, senin alanın)

**Sorun:** `ProductService.UpdateAsync` SKU'nun başka üründe olup olmadığına bakmıyor. Başka bir
ürünün SKU'sunu yazarsan veritabanındaki unique index patlar ve **500** döner. `CreateAsync` ise
aynı durumda `ConflictException` fırlatıyor, o da 409 olarak dönüyor.

- `UpdateAsync`'e `CreateAsync`'teki kontrolü ekle: ürün bulunduktan sonra, kaydetmeden önce.
- **Tuzak:** `IsSkuExistsAsync` ürünün **kendi** SKU'sunu da bulur. SKU'yu değiştirmeden fiyatı
  güncellemek istersen kendinle çakışırsın. Kontrolü sadece SKU değiştiyse yap.
- `ProductServiceTests`'e bir test ekle: SKU başka üründeyse `ConflictException` fırlatılıyor ve
  `SaveChangesAsync` çağrılmıyor. `CreateProduct`'ın aynı testini örnek al.

**Kontrol:** `dotnet test --filter "FullyQualifiedName~Services"` geçiyor. Scalar'dan 1 numaralı
ürünün SKU'sunu 2 numaralınınkiyle güncellemeye çalışınca 409 dönüyor.

### Adım 2: `useUpdateProduct(id)` hook'u (10 dk)

| | |
|---|---|
| **Dosya** | `web/src/features/products/useUpdateProduct.ts` |
| **Fonksiyon** | `export function useUpdateProduct(id: number)` |
| **`mutationFn`** | `ProductFormValues` alır |
| **İstek** | `api.PUT('/api/Product/UpdateProduct', { body: { id, ...values } })` |
| **`onSuccess`** | `['products']` key'ini invalidate eder |

| Backend cevabı | `mutationFn` ne yapar |
|---|---|
| 204 | bir şey döndürmez |
| 404 | `throw new Error('Ürün bulunamadı, silinmiş olabilir')` |
| 409 | `throw new Error('Bu SKU başka bir üründe kayıtlı')` |
| diğer | `throw new Error(...)`, mesajda HTTP kodu olsun |

`['products']` invalidate edilince **detay sorgusu da** yenilenir, çünkü onun key'i de
`'products'` ile başlıyor. Kaydedip detaya döndüğünde yeni bilgileri bu yüzden göreceksin.

**Ekranda:** değişiklik yok. **Kontrol:** `npx tsc -b` hatasız.

### Adım 3: Düzenleme sayfası (25 dk)

**Dosya:** `web/src/features/products/ProductEdit.tsx`. Brifingdeki gibi iki component:

| Component | Ne yapar |
|---|---|
| `export function ProductEdit()` | `useParams`'tan id'yi alır, `useProduct` ile ürünü yükler, yükleniyor / hata / bulunamadı durumlarını gösterir, ürün gelince `<ProductEditForm product={data} />` döndürür |
| `function ProductEditForm({ product }: { product: Product })` | dünkü form. Farklar: `defaultValues`, `useUpdateProduct`, başarılı olunca **detay sayfasına** (`/urunler/<id>`) gider |

- `Product` tipi `@/api/client`'tan gelir.
- `product.price` ve `product.stockQuantity` şemada `number | string`. `defaultValues`'ta
  `Number(...)` ile çevir, `ProductList`'te de böyle yapmıştın.
- `App.tsx`'e route: `/urunler/:id/duzenle`.

**Kontrol:** `/urunler/1/duzenle` açılınca form 1 numaralı ürünün bilgileriyle dolu.
`/urunler/99999/duzenle` → "Ürün bulunamadı".

### Adım 4: "Düzenle" linki (5 dk)

`productDetail.tsx`'te "← Ürünlere dön" linkinin yanına `/urunler/<id>/duzenle` adresine giden bir
"Düzenle" linki ekle.

### Adım 5: SKU hatasını alanın altında göstermek (15 dk)

Şu an 409 mesajı butonun üstünde çıkıyor. Hangi alanın hatalı olduğu belli olsun diye SKU
input'unun altında göstereceğiz. react-hook-form'da bunun için `setError` var:

```tsx
setError('sku', { message: 'Bu SKU başka bir üründe kayıtlı' })
```

Sorun şu: component'e gelen hata düz bir `Error`, HTTP kodu içinde yok. C#'ta `ConflictException`
ile yaptığın şeyin aynısını yapacağız, kodu taşıyan bir hata sınıfı:

| Dosya | Ne yapar |
|---|---|
| `web/src/api/ApiError.ts` | `export class ApiError extends Error`, ek olarak bir `status: number` alanı. Constructor `(status, message)` alır |
| `useUpdateProduct.ts` | `throw new Error(...)` yerine `throw new ApiError(409, '...')` |
| `ProductEdit.tsx` | `mutate`'in ikinci parametresine `onError` ekle: hata `ApiError` ve `status === 409` ise `setError('sku', ...)` |

C#'taki `ex is ConflictException` kontrolünün TypeScript karşılığı `error instanceof ApiError`.

**Not:** Bu projenin TypeScript ayarı, constructor parametresine `public` yazma kısayolunu kabul
etmiyor. Alanı sınıfta ayrıca tanımla, constructor'da `this.status = status` ile ata.

### Bitti sayılması için

- [ ] Detaydaki "Düzenle" → form dolu açılıyor
- [ ] Fiyatı değiştir, kaydet → detaya dönüyor, yeni fiyat F5 atmadan görünüyor
- [ ] Sadece fiyatı değiştirince SKU hatası **çıkmıyor**
- [ ] Başka bir ürünün SKU'sunu yazınca hata SKU alanının altında çıkıyor, form dolu kalıyor
- [ ] Listeye dönünce de yeni bilgiler görünüyor
- [ ] `dotnet test` geçiyor, `npm run build` temiz, `npm run lint` yeni uyarı vermiyor

## 3. AI rötuşu (~15 dk)

`ProductEdit.tsx`'i ve `productDetail.tsx`'teki "Düzenle" linkini AI'ya ver: *"ProductCreate.tsx
ile aynı görünsün. `register`, `defaultValues`, `onSubmit`, `setError` ve hook'lara dokunma."*
Sonra `git diff`'e bak.

## 4. Review + kontrol noktası (~30 dk)

"Bitti" de, kodunu PR gibi inceleyeyim. Sonra Gün 16'da konuştuğumuz kontrol noktası: şu üç
cümleye ne kadar katıldığını konuşacağız. Test değil, sadece nasıl hissettiğin.

1. "Bugünkü kodu ben yazdım, her satırı ne yapıyor anlatabilirim."
2. "Yarın aynı formu sipariş için yazmam gerekse nereden başlayacağımı bilirim."
3. "Bu yöntemle devam etmek istiyorum."

Cevaplara göre Gün 19-23'ü aynen sürdürür ya da değiştiririz.
