# 🚀 Delta Store Backend API

بک‌اند فروشگاه آنلاین دلتا با Node.js + Express + MongoDB

---

## ⚡ نصب و راه‌اندازی

```bash
# 1. نصب وابستگی‌ها
npm install

# 2. ساخت فایل .env
cp .env.example .env
# فایل .env را ویرایش کنید

# 3. پر کردن دیتابیس با داده اولیه
npm run seed

# 4. اجرای سرور در حالت توسعه
npm run dev

# 5. اجرای سرور در حالت production
npm start
```

---

## 🔑 متغیرهای محیطی (.env)

| متغیر | توضیح |
|---|---|
| `MONGO_URI` | آدرس MongoDB |
| `JWT_SECRET` | کلید مخفی JWT (حتماً تغییر دهید) |
| `ZARINPAL_MERCHANT_ID` | شناسه درگاه زرین‌پال |
| `ZARINPAL_SANDBOX` | `true` برای تست، `false` برای واقعی |
| `FRONTEND_URL` | آدرس فرانت‌اند برای CORS و redirect |

---

## 📡 مستندات API

### 🔐 احراز هویت

| Method | Endpoint | توضیح | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | ثبت‌نام | — |
| POST | `/api/auth/login` | ورود | — |
| GET | `/api/auth/me` | اطلاعات کاربر | ✅ |
| PUT | `/api/auth/update-profile` | ویرایش پروفایل | ✅ |
| PUT | `/api/auth/change-password` | تغییر رمز | ✅ |
| POST | `/api/auth/addresses` | افزودن آدرس | ✅ |
| DELETE | `/api/auth/addresses/:id` | حذف آدرس | ✅ |
| POST | `/api/auth/wishlist/:productId` | toggle علاقه‌مندی | ✅ |

**مثال ثبت‌نام:**
```json
POST /api/auth/register
{
  "name": "علی رضایی",
  "email": "ali@example.com",
  "phone": "09121234567",
  "password": "mypassword123"
}
```

**مثال ورود:**
```json
POST /api/auth/login
{
  "email": "ali@example.com",
  "password": "mypassword123"
}
// Response: { token: "eyJ...", user: {...} }
```

---

### 📦 محصولات

| Method | Endpoint | توضیح | Auth |
|---|---|---|---|
| GET | `/api/products` | لیست محصولات | — |
| GET | `/api/products/:id` | جزئیات محصول | — |
| POST | `/api/products` | ایجاد محصول | 🔴 Admin |
| PUT | `/api/products/:id` | ویرایش محصول | 🔴 Admin |
| DELETE | `/api/products/:id` | حذف محصول | 🔴 Admin |
| POST | `/api/products/:id/reviews` | ثبت نظر | ✅ |

**Query Parameters برای GET /api/products:**
```
?category=blender
?brand=فیلیپس
?minPrice=100000&maxPrice=1000000
?badge=sale
?search=مخلوط
?sort=cheapest | expensive | newest | popular | rating
?page=1&limit=12
```

---

### 🛒 سفارش‌ها

| Method | Endpoint | توضیح | Auth |
|---|---|---|---|
| POST | `/api/orders` | ایجاد سفارش | ✅ |
| GET | `/api/orders/my` | سفارش‌های من | ✅ |
| GET | `/api/orders/:id` | جزئیات سفارش | ✅ |
| GET | `/api/orders` | همه سفارش‌ها | 🔴 Admin |
| PUT | `/api/orders/:id/status` | تغییر وضعیت | 🔴 Admin |

**مثال ایجاد سفارش:**
```json
POST /api/orders
{
  "orderItems": [
    { "product": "PRODUCT_ID", "qty": 2 }
  ],
  "shippingAddress": {
    "province": "تهران",
    "city": "تهران",
    "address": "خیابان ولیعصر، پلاک ۱۲",
    "postalCode": "1234567890",
    "phone": "09121234567"
  },
  "couponCode": "DELTA20"
}
```

---

### 💳 پرداخت (زرین‌پال)

| Method | Endpoint | توضیح | Auth |
|---|---|---|---|
| POST | `/api/payments/request` | درخواست پرداخت | ✅ |
| GET | `/api/payments/verify` | تأیید پرداخت (callback) | — |
| POST | `/api/payments/validate-coupon` | اعتبارسنجی کد تخفیف | ✅ |

**فلوی پرداخت:**
```
1. POST /api/payments/request { orderId }
   → دریافت paymentUrl
2. Redirect کاربر به paymentUrl (زرین‌پال)
3. زرین‌پال کاربر را به callback_url هدایت می‌کند
4. GET /api/payments/verify?orderId=...&Authority=...&Status=OK
   → تأیید پرداخت و redirect به فرانت‌اند
```

---

### 🔧 پنل ادمین

| Method | Endpoint | توضیح |
|---|---|---|
| GET | `/api/admin/dashboard` | آمار کلی |
| GET | `/api/admin/users` | لیست کاربران |
| PUT | `/api/admin/users/:id` | ویرایش کاربر |
| GET | `/api/admin/coupons` | لیست کوپن‌ها |
| POST | `/api/admin/coupons` | ایجاد کوپن |
| PUT | `/api/admin/coupons/:id` | ویرایش کوپن |
| DELETE | `/api/admin/coupons/:id` | حذف کوپن |

---

## 🗄️ ساختار دیتابیس

```
Users       → name, email, phone, password, role, addresses[], wishlist[]
Products    → name, brand, category, price, countInStock, reviews[]
Orders      → user, orderItems[], shippingAddress, totalPrice, status, paymentResult
Coupons     → code, type, value, maxUses, expiresAt
```

---

## 📁 ساختار پروژه

```
delta-backend/
├── src/
│   ├── config/
│   │   └── db.js              # اتصال MongoDB
│   ├── controllers/
│   │   ├── authController.js  # احراز هویت
│   │   ├── productController.js
│   │   ├── orderController.js
│   │   ├── paymentController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js            # JWT middleware
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   └── Coupon.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── orders.js
│   │   ├── payments.js
│   │   └── admin.js
│   ├── utils/
│   │   └── seeder.js          # داده اولیه
│   └── server.js              # نقطه شروع
├── uploads/                   # تصاویر آپلود شده
├── .env.example
├── package.json
└── README.md
```

---

## 🔐 کاربران پیش‌فرض (بعد از seed)

| نقش | ایمیل | رمز |
|---|---|---|
| Admin | admin@delta.ir | admin1234 |
| User | user@delta.ir | user1234 |

---

## 🌐 Deploy

### روی VPS ایرانی:
```bash
# نصب Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# نصب PM2
npm install -g pm2

# اجرا
pm2 start src/server.js --name delta-api
pm2 startup
pm2 save
```

### با Docker:
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```
