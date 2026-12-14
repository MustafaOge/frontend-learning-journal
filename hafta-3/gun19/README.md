# Gün 19: Ürün silme + sipariş verme

Gün sonunda:
- Ürün detayında bir **"Sil"** butonu olacak. Onay soracak, ürünü silecek ve listeye dönecek.
- Ürün detayında küçük bir **"Sipariş ver"** formu olacak. Adedi girip gönderince sipariş oluşacak
  ve yeni siparişin sayfası (`/siparisler/:id`) açılacak. Sayfada kalemler, toplam ve durum görünecek.

Çoğu dünkü kalıbın tekrarı. Yeni olan iki şey var: mutation'ın değer döndürmesi ve içinde dizi
olan bir body.

## Başlamadan önce (10 dk)

1. `OrderInventory` klasöründe dünkü özelliği main'e al, yeni branch aç:
   ```bash
   git checkout main
   git merge feat/urun-duzenle
   git push
   git checkout -b feat/sil-siparis
   ```
2. Bana **"branch hazır"** de. Backend'deki küçük değişikliği (aşağıda Adım 0) ben yapacağım.
3. Gün 18'den kalan iki küçük düzeltme hâlâ duruyor:
   - `useCreateProduct.ts`'teki `// mutate(5) deyince burası çalışır` yorumunu sil.
   - `productSchema.ts`'teki hata mesajlarının hepsi büyük harfle başlasın (`'en fazla 150...'`,
     `'lütfen sayı giriniz '` gibi).

## 1. Brifing (~15 dk)

### Silme: body'siz mutation

Silme isteğinde body yok, sadece id var. id, `useProduct`'taki GET'te olduğu gibi `path` ile gider.
Başka bir konudan örnek:

```ts
export function useDeleteCustomer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      const { response } = await api.DELETE('/api/Customer/{id}', {
        params: { path: { id } },
      })
      if (!response.ok) throw new Error(`Silinemedi (HTTP ${response.status})`)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['customers'] }),
  })
}
```

Kullanıcıya "emin misin?" diye sormak için tarayıcının hazır `confirm` fonksiyonu var. Tamam'a
basılırsa `true`, İptal'e basılırsa `false` döner:

```tsx
function handleDelete() {
  if (!confirm(`${customer.name} silinsin mi?`)) return   // İptal → hiçbir şey yapma
  deleteCustomer.mutate(customer.id, { onSuccess: () => navigate('/') })
}

<button onClick={handleDelete} disabled={deleteCustomer.isPending}>Sil</button>
```

Form yok, `handleSubmit` yok. Buton doğrudan `onClick` ile fonksiyonu çağırıyor.

### `mutationFn` değer döndürebilir

Dünkü `mutationFn` bir şey döndürmüyordu. Bugün sipariş oluşunca backend yeni siparişin id'sini
dönecek. O sayfaya gitmek için bu id lazım.

**Kural:** `mutationFn`'in `return` ettiği değer, `onSuccess`'e parametre olarak gelir.

```ts
// hook'ta
mutationFn: async (values: CustomerFormValues) => {
  const { data, response } = await api.POST('/api/Customer/Create', { body: values })
  if (!response.ok || !data) throw new Error(`Eklenemedi (HTTP ${response.status})`)
  return data.id                       // yeni müşterinin id'si
},

// component'te
createCustomer.mutate(values, {
  onSuccess: (newId) => navigate(`/musteriler/${newId}`),   // newId = yukarıdaki data.id
})
```

### İçinde dizi olan body

Backend sipariş için bir kalem listesi bekliyor. Her kalem bir ürün id'si ve adetten oluşuyor:

```ts
body: { orderItems: [{ productId: 5, quantity: 2 }] }
```

Bugün sipariş tek ürünlük olacak, dizide tek eleman var. Sepet (çok ürün) sonraya kalıyor.

## 2. Sen yaz (~60 dk)

**AI'ya kod yazdırma.** Takılırsan bana sor. Örnek alacağın dosyalar: `useUpdateProduct.ts`,
`useProduct.ts`, `ProductCreate.tsx`, `productDetail.tsx`.

### Adım 0: Backend'de sipariş id'si (ben yapıyorum)

**Sorun:** `CreateOrder` şu an 201 dönüyor ama body boş. Yeni siparişin id'si frontend'e gelmiyor.

**Ben:** `OrderService.CreateAsync` id döndürecek, controller `201` ile birlikte `{ id }` dönecek.

**Sen:** backend'i çalıştır, `web/` içinde `npm run api:tipler`.
**Kontrol:** `schema.d.ts`'te `OrderCreatedDto` var.

### Adım 1: `useDeleteProduct` hook'u (10 dk)

| | |
|---|---|
| **Dosya** | `web/src/features/products/useDeleteProduct.ts` |
| **Fonksiyon** | `export function useDeleteProduct()` |
| **`mutationFn`** | `id: number` alır |
| **İstek** | `api.DELETE('/api/Product/{id}', { params: { path: { id } } })` |
| **`onSuccess`** | `['products']` key'ini invalidate eder |

| Backend cevabı | `mutationFn` ne yapar |
|---|---|
| 204 | bir şey döndürmez |
| diğer | `throw new Error(...)`, mesajda HTTP kodu olsun |

Backend olmayan bir ürünü silmeye çalışınca da 204 dönüyor, 404 yok. O yüzden tablo kısa.

**Ekranda:** değişiklik yok. **Kontrol:** `npx tsc -b` hatasız.

### Adım 2: "Sil" butonu (10 dk)

`productDetail.tsx`'te "Düzenle" linkinin yanına bir "Sil" butonu ekle. Brifingdeki `handleDelete`
örneğinin aynısı:

- `confirm` ile sor. İptal'e basılırsa hiçbir şey yapma.
- Tamam'a basılırsa `mutate(...)`. Başarılı olunca listeye (`/`) git.
- İstek sürerken buton `disabled` olsun, yazısı "Siliniyor..." olsun.
- Hata olursa (`isError`) mesajı butonun altında göster.

`useNavigate` için `ProductEdit.tsx`'e bak.

**Kontrol:**
- Sil → İptal → hiçbir şey olmuyor.
- Sil → Tamam → listeye dönüyor, ürün listede yok (F5 atmadan).
- Adres çubuğuna silinen ürünün adresini yaz (`/urunler/<id>`) → "Ürün bulunamadı".

### Adım 3: `useCreateOrder` hook'u (10 dk)

Yeni klasör: `web/src/features/orders/`.

| | |
|---|---|
| **Dosya** | `web/src/features/orders/useCreateOrder.ts` |
| **Fonksiyon** | `export function useCreateOrder()` |
| **`mutationFn`** | `({ productId, quantity }: { productId: number; quantity: number })` alır |
| **İstek** | `api.POST('/api/Order/CreateOrder', { body: { orderItems: [{ productId, quantity }] } })` |
| **Döndürür** | yeni siparişin id'si (`data.id`) |
| **`onSuccess`** | `['products']` key'ini invalidate eder |

**Neden `['products']`?** Sipariş, ürünün stoğunu düşürür. Cache'teki ürün bilgisi eskir.

| Backend cevabı | `mutationFn` ne yapar |
|---|---|
| 201 | `return data.id` |
| 404 | `throw new Error('Ürün bulunamadı, silinmiş olabilir')` |
| 409 | `throw new Error('Stok yetersiz')` |
| diğer | `throw new Error(...)`, mesajda HTTP kodu olsun |

Hepsi düz `Error`. Bugün hatayı bir alanın altında göstermeyeceğiz, `ApiError` gerekmiyor.

**Ekranda:** değişiklik yok. **Kontrol:** `npx tsc -b` hatasız.

### Adım 4: Sipariş formu (20 dk)

| | |
|---|---|
| **Dosya** | `web/src/features/orders/OrderCreateForm.tsx` |
| **Component** | `export function OrderCreateForm({ product }: { product: Product })` |
| **Nerede görünür** | `productDetail.tsx`'te, kartın altında: `<OrderCreateForm product={data} />` |

Dünkü `ProductEditForm`'un küçük hali, tek input var:

- **Schema** (aynı dosyanın en üstünde): `quantity` sayı, tam sayı, en az 1. Mesajlar
  `productSchema.ts`'teki `stockQuantity` gibi. Tipi `z.infer` ile al.
- **`defaultValues`:** `{ quantity: 1 }`
- **`onSubmit`:** `createOrder.mutate({ productId: Number(product.id), quantity: values.quantity }, ...)`.
  `onSuccess`'te gelen id ile `/siparisler/<id>` adresine git.
- Hata mesajı butonun üstünde, `ProductCreate.tsx`'teki gibi.
- Buton: "Sipariş ver", istek sürerken `disabled` ve "Gönderiliyor...".

**Kontrol:**
- Adet 2 → Sipariş ver → adres `/siparisler/<yeni id>` oluyor. Sayfada "Bulunamadı" yazması
  normal, route'u Adım 5'te ekleyeceksin.
- Stoktan fazla adet → "Stok yetersiz".
- Adet 0 → "En az 1 olmalı", istek gitmiyor.

### Adım 5: Sipariş detay sayfası (20 dk)

**5a. `useOrder(id)` hook'u:** `web/src/features/orders/useOrder.ts`. `useProduct.ts`'in neredeyse
aynısı:

| | |
|---|---|
| **queryKey** | `['orders', { id }]` |
| **İstek** | `api.GET('/api/Order/{id}', { params: { path: { id } } })` |
| 200 | `return data` |
| 404 | `return null` |
| diğer | `throw new Error(...)` |

**5b. Sayfa:** `web/src/features/orders/OrderDetail.tsx`, `export function OrderDetail()`.
Yükleniyor / hata / "Sipariş bulunamadı" kısmı `productDetail.tsx` ile aynı. Sipariş gelince:

| Ne | Nasıl |
|---|---|
| Başlık | `Sipariş #{data.id}` |
| Tarih | `new Date(data.createdAt).toLocaleString('tr-TR')` |
| Durum | aşağıdaki `statusText` |
| Kalemler | `data.orderItems.map(...)`, `ProductList`'teki gibi. Her satırda ürün adı, adet, birim fiyat. `key={item.productId}` |
| Ürün adı | `item.productDto?.name`, `/urunler/<productId>` adresine link olsun |
| Toplam | `data.totalAmount`, para formatıyla (`productDetail.tsx`'teki `currency`) |

Backend durumu sayı olarak gönderiyor (1 Beklemede, 2 Onaylandı, 3 İptal edildi). Metne çevirmek
için bir nesne kullan, sayıyı anahtar olarak ver:

```ts
const statusText: Record<number, string> = { 1: 'Beklemede', 2: 'Onaylandı', 3: 'İptal edildi' }

statusText[Number(data.status)]   // 'Beklemede'
```

`createdAt`, `orderItems` gibi alanlar şemada `?` ile işaretli (zorunlu değil). TypeScript
"undefined olabilir" diye kızarsa `?.` (varsa al) ve `??` (yoksa şunu kullan) işine yarar.

**5c. Route:** `App.tsx`'e `/siparisler/:id`.

**Kontrol:** Sipariş ver → sipariş sayfası açılıyor, ürün adı, adet ve toplam doğru. Ürün adına
tıkla → ürün detayında stok düşmüş görünüyor (F5 atmadan).

### Bitti sayılması için

- [ ] Sil → onay → listeye dönüyor, ürün yok
- [ ] Sil → İptal → hiçbir şey olmuyor
- [ ] Sipariş ver → sipariş sayfası açılıyor, bilgiler doğru
- [ ] Ürüne dönünce stok düşmüş, F5 atmadan
- [ ] Stoktan fazla adet → "Stok yetersiz", sayfa değişmiyor
- [ ] `npm run build` temiz, `npm run lint` yeni uyarı vermiyor

### Bonus (isteğe bağlı): Siparişi iptal et

Sipariş sayfasına "İptal et" butonu: `POST /api/Order/{id}/cancel`. Silme butonunun aynı kalıbı.
Farklar: iptal stoğu geri artırır, o yüzden `['orders']` **ve** `['products']` invalidate edilir.
Sipariş zaten iptalse (`status === 3`) buton görünmesin.

## 3. AI rötuşu (~15 dk)

`OrderCreateForm.tsx`, `OrderDetail.tsx` ve `productDetail.tsx`'teki Sil butonunu AI'ya ver:
*"ProductCreate.tsx ve productDetail.tsx ile aynı görünsün. Hook'lara, `mutate`, `onSuccess`,
`register`, `navigate` ve `confirm`'e dokunma."* Sonra `git diff`'e bak.

## 4. Review (~30 dk)

"Bitti" de, kodunu PR gibi inceleyeyim. Sonra commit.
