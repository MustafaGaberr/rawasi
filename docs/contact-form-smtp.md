# نموذج التواصل: إرسال SMTP

النموذج في `/ar/contact` وفي المودال (زرار «تواصل معنا» في الرئيسية) بيبعت الرسالة على
`POST /api/contact`، والراوت ده بيبعت الإيميل عن طريق SMTP بتاع Hostinger.
مفيش أي باسورد في الريبو: كل الإعدادات من متغيرات البيئة.

## متغيرات البيئة

| المتغير | القيمة المتوقعة | إلزامي |
| --- | --- | --- |
| `SMTP_HOST` | `smtp.hostinger.com` | لا (ده الافتراضي) |
| `SMTP_PORT` | `465` مع SSL، أو `587` مع STARTTLS | لا (الافتراضي `465`) |
| `SMTP_SECURE` | `true` للبورت 465، و`false` للبورت 587 | لا (الافتراضي `true`) |
| `SMTP_USER` | `info@rawasi-sa.com` | **نعم** |
| `SMTP_PASS` | باسورد صندوق `info@rawasi-sa.com` من Hostinger | **نعم** |
| `CONTACT_TO` | `info@rawasi-sa.com` (الإيميل اللي بيستقبل الرسائل) | لا (الافتراضي `info@rawasi-sa.com`) |
| `CONTACT_FROM` | `info@rawasi-sa.com` (المرسل الظاهر في الهيدر) | لا (الافتراضي نفس `SMTP_USER`) |

## الخطوات

1. في Vercel: Project Settings ثم Environment Variables، ضيف المتغيرات فوق لكل
   البيئات (Production وPreview وDevelopment).
2. اعمل Redeploy بعد إضافة المتغيرات، لأن المتغيرات بتتقرأ وقت تشغيل الدالة.
3. لو الباسورد اتغير من لوحة Hostinger، حدّث `SMTP_PASS` واعمل Redeploy.

## السلوك

- لو `SMTP_USER` أو `SMTP_PASS` مش موجودين، الراوت بيرجّع 503، والزائر بيشوف رسالة
  عامة بتقوله يستخدم التليفون أو الواتساب. السبب بيتكتب في لوج السيرفر فقط.
- أي فشل في SMTP بيرجّع 502 بنفس الرسالة العامة، من غير أي تفاصيل تقنية للزائر.
- فيه هوني بوت (حقل `company` مخفي) وحّد إرسال لكل IP كل 10 دقايق (5 رسائل).
- الرسالة بتوصل وفيها `Reply-To` ببريد الزائر، فالرد من الإنبوكس بيروح له مباشرة.

## اختبار محلي

```bash
SMTP_HOST=127.0.0.1 SMTP_PORT=2525 SMTP_SECURE=false \
SMTP_USER=info@rawasi-sa.com SMTP_PASS=dummy \
CONTACT_TO=info@rawasi-sa.com npm run start -- -p 3127
```

أي سيرفر SMTP محلي بيستقبل الرسالة يكفي للتأكد من صيغة الإيميل والهيدرز.
