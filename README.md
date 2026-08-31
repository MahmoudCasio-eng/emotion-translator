# FoodOrder - نظام طلب الطعام عبر الإنترنت

## وصف المشروع

**FoodOrder** هو نظام شامل لطلب الطعام عبر الإنترنت يربط بين العملاء والمطاعم ومناديب التوصيل والمسؤولين. يوفر المنصة تجربة سلسة ومتكاملة لجميع الأطراف.

## الميزات الرئيسية

### 1. واجهة العميل (User)
- **تصفح المطاعم**: عرض جميع المطاعم المتاحة مع فلترات حسب الفئة والتقييم
- **قائمة الطعام**: عرض قائمة الأطباق لكل مطعم مع الصور والأوصاف والأسعار
- **سلة المشتريات**: إضافة وإدارة الأطباق في سلة المشتريات
- **اتمام الشراء**: تحديد عنوان التوصيل واختيار طريقة الدفع
- **متابعة الطلبات**: عرض جميع الطلبات السابقة والحالية
- **تقييم المطاعم**: إمكانية تقييم المطاعم والأطباق

### 2. واجهة المطعم (Restaurant)
- **إدارة القائمة**: إضافة وتعديل وحذف الأطباق
- **إدارة الطلبات**: عرض جميع الطلبات الواردة وتحديث حالة كل طلب
- **لوحة التحكم**: عرض إحصائيات المبيعات والتقييمات
- **إدارة الملف الشخصي**: تحديث معلومات المطعم
- **التوافر**: فتح وإغلاق المطعم

### 3. واجهة مندوب التوصيل (Delivery)
- **الطلبات المتاحة**: عرض جميع الطلبات الجاهزة للتوصيل
- **الطلب الحالي**: عرض تفاصيل الطلب الحالي
- **تحديث الموقع**: تحديد الموقع الحالي على الخريطة
- **التوافر**: تفعيل أو إلغاء التوفر
- **السجل**: عرض تاريخ التوصيلات
- **التوثيق**: يجب توثيق مندوب التوصيل من قبل المسؤول

### 4. واجهة المسؤول (Admin)
- **لوحة التحكم**: عرض إحصائيات النظام الكاملة
- **إدارة المستخدمين**: إضافة وتعديل وحذف المستخدمين
- **إدارة المطاعم**: الموافقة أو رفض المطاعم الجديدة
- **إدارة مناديب التوصيل**: توثيق أو إلغاء توثيق مناديب التوصيل
- **إدارة الطلبات**: عرض جميع الطلبات وتحديث حالتها
- **التقارير**: توليد تقارير مفصلة

## هيكلية المشروع

```
food-order-app/
├── backend/
│   ├── config/
│   │   ├── db.js           # اتصال قاعدة البيانات
│   │   └── cloudinary.js   # إعداد Cloudinary
│   ├── controllers/
│   │   ├── authController.js      # التحكم في المصادقة
│   │   ├── userController.js      # تحكم المستخدم
│   │   ├── restaurantController.js # تحكم المطعم
│   │   ├── deliveryController.js  # تحكم مندوب التوصيل
│   │   └── adminController.js     # تحكم المسؤول
│   ├── middleware/
│   │   └── auth.js         # middleware للمصادقة
│   ├── models/
│   │   ├── User.js         # نموذج المستخدم
│   │   ├── Restaurant.js   # نموذج المطعم
│   │   ├── Product.js      # نموذج المنتج
│   │   ├── Order.js        # نموذج الطلب
│   │   └── Delivery.js     # نموذج مندوب التوصيل
│   ├── routes/
│   │   ├── authRoutes.js      # طرق المصادقة
│   │   ├── userRoutes.js      # طرق المستخدم
│   │   ├── restaurantRoutes.js # طرق المطعم
│   │   ├── deliveryRoutes.js  # طرق مندوب التوصيل
│   │   └── adminRoutes.js     # طرق المسؤول
│   ├── .env.example        # ملف بيئة مثال
│   └── server.js           # ملف الخادم الرئيسي
│
└── frontend/
    ├── user/
    │   ├── index.html       # الصفحة الرئيسية
    │   ├── restaurants.html  # قائمة المطاعم
    │   ├── restaurant.html   # صفحة المطعم
    │   ├── checkout.html     # صفحة اتمام الشراء
    │   ├── orders.html       # قائمة الطلبات
    │   ├── profile.html      # الملف الشخصي
    │   ├── login.html        # تسجيل الدخول
    │   └── register.html     # إنشاء حساب
    │
    ├── restaurant/
    │   ├── index.html       # لوحة التحكم
    │   ├── menu.html         # إدارة القائمة
    │   ├── add-product.html  # إضافة منتج
    │   ├── edit-product.html # تعديل منتج
    │   ├── orders.html       # إدارة الطلبات
    │   └── profile.html      # الملف الشخصي
    │
    ├── delivery/
    │   ├── index.html       # لوحة التحكم
    │   ├── available-orders.html # الطلبات المتاحة
    │   ├── current-order.html # الطلب الحالي
    │   ├── history.html      # السجل
    │   └── profile.html      # الملف الشخصي
    │
    ├── admin/
    │   ├── index.html       # لوحة التحكم
    │   ├── users.html        # إدارة المستخدمين
    │   ├── restaurants.html  # إدارة المطاعم
    │   ├── deliveries.html   # إدارة مناديب التوصيل
    │   ├── orders.html       # إدارة الطلبات
    │   ├── reports.html      # التقارير
    │   └── settings.html     # الإعدادات
    │
    └── assets/
        ├── css/
        │   └── styles.css     # أنماط CSS
        ├── js/
        │   └── app.js         # JavaScript الرئيسي
        └── images/           # الصور
```

## المتطلبات

### Backend
- Node.js v16+
- MongoDB
- npm أو yarn

### Frontend
- متصفح حديث (Chrome, Firefox, Safari, Edge)

## التثبيت

### 1. تثبيت Backend

```bash
cd backend
npm install
```

أنشئ ملف `.env` في مجلد backend استنادًا إلى `.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/food-order-app
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=30d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
FRONTEND_URL=http://localhost:3000
```

شغل الخادم:

```bash
npm run dev
# أو
node server.js
```

### 2. تثبيت Frontend

افتح الملفات في مجلد `frontend` في متصفحك. يمكنك استخدام:
- `frontend/index.html` للصفحة الرئيسية
- `frontend/user/` لواجهة المستخدم
- `frontend/restaurant/` لواجهة المطعم
- `frontend/delivery/` لواجهة مندوب التوصيل
- `frontend/admin/` لواجهة المسؤول

## استخدام API

### المصادقة

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | تسجيل مستخدم جديد |
| POST | `/api/auth/login` | تسجيل الدخول |
| GET | `/api/auth/me` | الحصول على بيانات المستخدم الحالي |

### المستخدم (User)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/restaurants` | الحصول على جميع المطاعم |
| GET | `/api/user/restaurants/:id` | الحصول على مطعم معين |
| GET | `/api/user/restaurants/:id/menu` | الحصول على قائمة مطعم |
| GET | `/api/user/products/:id` | الحصول على منتج معين |
| POST | `/api/user/orders` | إنشاء طلب جديد |
| GET | `/api/user/orders` | الحصول على طلبات المستخدم |
| GET | `/api/user/orders/:id` | الحصول على طلب معين |
| PUT | `/api/user/orders/:id/cancel` | إلغاء طلب |

### المطعم (Restaurant)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/restaurant` | إنشاء مطعم جديد |
| GET | `/api/restaurant/profile` | الحصول على ملف المطعم |
| PUT | `/api/restaurant` | تحديث معلومات المطعم |
| PUT | `/api/restaurant/toggle` | فتح/إغلاق المطعم |
| POST | `/api/restaurant/products` | إضافة منتج جديد |
| GET | `/api/restaurant/products` | الحصول على جميع المنتجات |
| PUT | `/api/restaurant/products/:id` | تحديث منتج |
| DELETE | `/api/restaurant/products/:id` | حذف منتج |
| GET | `/api/restaurant/orders` | الحصول على طلبات المطعم |
| GET | `/api/restaurant/orders/:id` | الحصول على طلب معين |
| PUT | `/api/restaurant/orders/:id/status` | تحديث حالة الطلب |

### مندوب التوصيل (Delivery)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/delivery/register` | تسجيل كمندوب توصيل |
| GET | `/api/delivery/profile` | الحصول على ملف مندوب التوصيل |
| PUT | `/api/delivery/availability` | تحديث التوفر |
| PUT | `/api/delivery/location` | تحديث الموقع |
| GET | `/api/delivery/orders/available` | الحصول على الطلبات المتاحة |
| PUT | `/api/delivery/orders/:id/accept` | قبول طلب |
| GET | `/api/delivery/orders/current` | الحصول على الطلب الحالي |
| PUT | `/api/delivery/orders/:id/complete` | استلام الطلب |
| GET | `/api/delivery/orders/history` | الحصول على السجل |
| GET | `/api/delivery/stats` | الحصول على إحصائيات مندوب التوصيل |

### المسؤول (Admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/users` | الحصول على جميع المستخدمين |
| GET | `/api/admin/users/:id` | الحصول على مستخدم معين |
| PUT | `/api/admin/users/:id` | تحديث مستخدم |
| DELETE | `/api/admin/users/:id` | حذف مستخدم |
| GET | `/api/admin/restaurants` | الحصول على جميع المطاعم |
| PUT | `/api/admin/restaurants/:id/approve` | الموافقة على مطعم |
| PUT | `/api/admin/restaurants/:id/reject` | رفض مطعم |
| DELETE | `/api/admin/restaurants/:id` | حذف مطعم |
| GET | `/api/admin/deliveries` | الحصول على جميع مناديب التوصيل |
| PUT | `/api/admin/deliveries/:id/verify` | توثيق مندوب توصيل |
| PUT | `/api/admin/deliveries/:id/unverify` | إلغاء توثيق مندوب توصيل |
| DELETE | `/api/admin/deliveries/:id` | حذف مندوب توصيل |
| GET | `/api/admin/orders` | الحصول على جميع الطلبات |
| GET | `/api/admin/orders/:id` | الحصول على طلب معين |
| PUT | `/api/admin/orders/:id/status` | تحديث حالة الطلب |
| GET | `/api/admin/stats` | الحصول على إحصائيات النظام |

## الأدوار والصلاحيات

| الدور | الوصف | الصلاحيات |
|-------|------|------------|
| **User** | العميل | تصفح المطاعم، طلب الطعام، متابعة الطلبات |
| **Restaurant** | صاحب المطعم | إدارة القائمة، إدارة الطلبات، إدارة الملف الشخصي |
| **Delivery** | مندوب التوصيل | قبول الطلبات، تحديث الموقع، استلام الطلبات |
| **Admin** | المسؤول | إدارة جميع المستخدمين والمطاعم ومناديب التوصيل والطلبات |

## التوثيق

- **المستخدمون**: يمكنهم التسجيل ودخول دون توثيق
- **المطاعم**: يجب الموافقة عليها من قبل المسؤول
- **مناديب التوصيل**: يجب توثيقهم من قبل المسؤول
- **المسؤول**: يتم إنشاؤه يدويًا

## التكنولوجيات المستخدمة

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT (JSON Web Tokens)
- Socket.io (للتحديثات في الوقت الفعلي)
- bcrypt (لتشفير كلمات المرور)
- Cloudinary (لتخزين الصور)

### Frontend
- HTML5
- CSS3
- JavaScript (ES6+)
- Font Awesome (الأيقونات)

## المساهمة

1. قم بfork للمشروع
2. أنشئ branch جديد (`git checkout -b feature/your-feature`)
3. قم بإجراء التغييرات
4. قم بcommit للتغييرات (`git commit -m 'Add some feature'`)
5. قم بدفع التغييرات إلى branch (`git push origin feature/your-feature`)
6. افتح Pull Request

## الترخيص

MIT License

## الاتصال

- البريد الإلكتروني: support@foodorder.com
- الموقع الإلكتروني: https://foodorder.com

---

## اللغة

هذا المشروع يدعم اللغة العربية بالكامل.

## ملاحظات

- تأكد من تثبيت MongoDB وتشغيله قبل تشغيل الخادم
- يمكن استخدام Cloudinary أو أي خدمة أخرى لتخزين الصور
- يمكنك تعديل ملف `.env` حسب بيئتك
- في حالة الإنتاج، تأكد من استخدام HTTPS وتأمين جميع النقاط الحساسة
