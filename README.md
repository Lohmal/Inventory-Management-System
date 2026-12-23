# IMS

Envanter takip uygulaması: Next.js, Prisma, MongoDB.

## Kurulum

Node 22.18 veya üstü gerekir ve Docker Desktop açık olmalıdır. `.env` git'e girmez, her bilgisayarda oluşturulur:

```env
DATABASE_URL="mongodb://127.0.0.1:27018/ims?replicaSet=rs0"
AUTH_SECRET="rastgele uzun bir değer: openssl rand -base64 32"

# Şifre sıfırlama e-postaları
APP_URL="http://localhost:3001"
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="hesap@gmail.com"
EMAIL_PASSWORD="Gmail uygulama şifresi"
EMAIL_FROM="IMS <hesap@gmail.com>"
```

```bash
npm install
npm run db:up         # MongoDB'yi Docker'da başlatır
npx prisma db push    # ilk kurulumda indeksleri oluşturur
npm run dev
```

Uygulama http://localhost:3001 adresinde açılır. `npm run db:down` veritabanını durdurur, veriler Docker volume'unda kalır.

## Tamamını Docker'da çalıştırma

`.env` hazırken uygulama ve veritabanı birlikte açılır, Node kurulu olması gerekmez:

```bash
docker compose up -d --build    # http://localhost:3012
docker compose logs -f app      # günlükler
docker compose down             # durdurur, veriler kalır
```

Kod değişince aynı `up` komutunu yeniden çalıştırın. Uygulama yalnızca bu makineye açıktır; sunucuda önüne HTTPS'li bir ters vekil
(Caddy, Nginx) koyun ve `APP_URL`'yi gerçek adres yapın.

Canlı ortamda aynı değişkenleri barındırma panelinde tanımlayın. `APP_URL` sitenin gerçek adresi
olmalı, sıfırlama bağlantıları onunla kurulur.

## Üyelik onayı

Boş veritabanında açılan ilk hesap yönetici olur. Sonraki kayıtlar bir yöneticinin onayını bekler.
Yönetici, Yönetim > Kullanıcılar sayfasından otomatik onayı açabilir.

E-posta gönderimi ayarlıysa yeni kayıtlara doğrulama bağlantısı gider. 7 gün içinde doğrulanmayan hesap
envanterleriyle birlikte silinir; temizlik sunucu açılırken ve her saat çalışır. Yöneticinin onayı
e-postayı da doğrulanmış sayar.

## Envanter rolleri

Sahip her şeyi yapar. Düzenleyen ürünleri değiştirir, istenirse üyeleri yönetme ve envanteri düzenleme
izni de alır. Gözlemleyen yalnızca görür. Kurallar `src/lib/inventory-access.ts` içindedir.

## Eski şifreler

Şifreler scrypt ile saklanır. Düz metin kalan eski kayıtlar ilk girişte dönüşür. Hepsini birden
dönüştürmek için, **yeni sürüm yayına alındıktan sonra** `.env` içindeki `DATABASE_URL` ilgili
veritabanını gösterirken `npm run db:hash-passwords` çalıştırın.
