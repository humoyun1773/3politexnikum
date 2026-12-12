# 3-Politexnikum Student Hub — backend audit va talablar

## 1. Tekshiruv holati

Tekshiruv manbalari: src/services/*.ts, src/types/*.ts, student/teacher/admin sahifalari, README.md va .env.example.

http://169.58.215.170:8090 hosti tekshiruv vaqtida ulanmayapti: Unable to connect to the remote server. Shu sababli jonli Swagger/OpenAPI sxemasi va endpoint statuslari tasdiqlanmadi. Repository ichida backend kodi yoki swagger.json/openapi.yaml ham topilmadi. Loyiha hozir frontend-only integratsiya holatida.

## 2. Kritik xulosalar

| Daraja | Muammo | Ta’siri |
|---|---|---|
| Blocker | API server tekshiruv paytida mavjud emas/yopiq | Integratsion test va Swagger tasdiqlanmaydi |
| Critical | HTTP IP manzil ishlatilmoqda | JWT va shaxsiy ma’lumotlar himoyasiz |
| Critical | Admin users/groups API yo‘q | Admin boshqaruv sahifalari ishlamaydi |
| Critical | Teacher davomat yozish va baholash oqimi yo‘q | O‘qituvchi faqat ko‘radi, ma’lumot kiritolmaydi |
| High | Role/ownership permission kontrakti aniq emas | Begona guruh yoki fan ma’lumoti oshkor bo‘lishi mumkin |
| High | Pagination/error/field formatlari standart emas | Frontend javoblarni yo‘qotishi yoki noto‘g‘ri ko‘rsatishi mumkin |
| High | Fayl yuklash xavfsizligi ko‘rsatilmagan | Zararli yoki haddan katta fayl xavfi |
| Medium | Chat polling bilan ishlaydi, realtime kontrakt yo‘q | Ortiqcha so‘rov va kechikish |

## 3. Frontend kutayotgan endpointlar

Barcha endpointlar /api prefiksida, JWT Bearer token bilan ishlashi va role bo‘yicha server-side filter qilishi kerak.

### Auth va profil

| Method | Path | Kontrakt |
|---|---|---|
| POST | /api/auth/login/ | Body {login,password}; response {access,refresh,user} |
| POST | /api/auth/refresh/ | Body {refresh}; response access, rotation bo‘lsa yangi refresh ham |
| GET | /api/auth/me/ | id, username, role, roles |
| GET/PATCH | /api/me/ | Profil; PATCH first_name,last_name,avatar, avatar multipart |
| GET/PATCH | /api/settings/ | language, dark_mode va notification flaglar |
| POST | /api/settings/change-password/ | old_password,new_password |

### Student va umumiy akademik API

| Method | Path | Talab |
|---|---|---|
| GET | /api/dashboard/ | stats, attendance, grades, assignments, announcements |
| GET | /api/search/?q= | fan, topshiriq, kitob server-side qidiruvi |
| GET | /api/schedule/ | weekday filter |
| GET | /api/schedule/today/ | bugungi darslar |
| GET | /api/schedule/next/ | keyingi dars yoki null |
| GET | /api/schedule/week/ | haftalik jadval |
| GET | /api/grades/ | subject filter; student faqat o‘z bahosi |
| GET | /api/rating/ | scope=group, my_rank, my_score, top/results |
| GET/POST | /api/goals/ | goal list/create |
| GET/PUT/PATCH/DELETE | /api/goals/{id}/ | faqat goal egasi |
| GET | /api/attendance/ | student o‘zi; teacher o‘z darsi |
| GET | /api/attendance/summary/ | percentage, total/present/absent/late |
| GET | /api/attendance/by-subject/ | fan kesimidagi summary |
| GET | /api/attendance/calendar/ | array yoki sana map — bittasi standartlansin |
| GET | /api/assignments/ | rol/guruh bo‘yicha topshiriqlar |
| GET | /api/assignments/{id}/ | topshiriq tafsiloti |
| POST | /api/assignments/{id}/submit/ | JSON comment yoki multipart file+comment |
| GET | /api/books/?q= | qidiruv va ruxsatli media URL |

### Communication

| Method | Path | Talab |
|---|---|---|
| GET | /api/announcements/ | user/group/role bo‘yicha e’lonlar |
| GET/POST | /api/chat/ | group chat; pagination, sort, text validation |
| GET | /api/notifications/ | faqat joriy user notificationlari |
| GET/PATCH/DELETE | /api/notifications/{id}/ | faqat egasi; PATCH kamida is_read |
| DELETE | /api/notifications/clear-read/ | joriy userning o‘qilganlari |
| POST | /api/notifications/read-all/ | joriy user |
| GET | /api/notifications/unread-count/ | unread_count yoki count, bittasi tanlansin |
| GET | /api/schema/?format=json | OpenAPI JSON; productionda cheklangan access |

## 4. Yetishmayotgan funksiyalar

### Teacher

- GET /api/teacher/classes/ yoki /api/classes/?teacher=me: guruh, fan, xona, student count.
- GET /api/teacher/students/: faqat biriktirilgan guruh studentlari.
- GET /api/teacher/attendance/: dars/sana/guruh bo‘yicha yozuvlar.
- POST /api/teacher/attendance/ yoki bulk endpoint: present|absent|late yozish/yangilash.
- GET /api/teacher/assignments/{id}/submissions/: submissionlar.
- PATCH /api/submissions/{id}/grade/: score, teacher_comment, score range va deadline qoidasi.
- Zarur bo‘lsa teacher assignments va announcements CRUD.

### Admin

- GET/POST /api/admin/users/, GET/PATCH/DELETE /api/admin/users/{id}/.
- Password reset/invite endpointi.
- GET/POST/PATCH/DELETE /api/admin/groups/ va directions/subjects kataloglari.
- Group membership va teacher assignment bulk endpointlari.
- Real aggregate dashboard: user/group count, attendance/grade metrics.
- Announcement, book/media va notification template CRUD.
- Filter, search, pagination, CSV export va active|inactive soft-delete.

## 5. Response kontrakti

1. API versionlansin: masalan /api/v1/; eski /api/ uchun migration rejasi bo‘lsin.
2. Barcha listlar bitta pagination formatidan foydalansin:

    {
      "count": 120,
      "next": "https://api.example/api/v1/books/?page=2",
      "previous": null,
      "results": []
    }

Frontend hozir array yoki resultsni qabul qiladi, lekin next paginationni davom ettirmaydi.

3. Sana-vaqtlar ISO-8601 UTC (2026-12-10T12:30:00Z), ID turlari bir xil bo‘lsin.
4. Enumlar OpenAPI’da ko‘rsatilsin: role, attendance status, assignment kind, category, language.
5. Field turlari doimiy bo‘lsin: is_mine boolean, submitted boolean; percentage va attendance_percentdan bittasi.
6. Yagona error format:

    {
      "code": "VALIDATION_ERROR",
      "message": "Ma'lumotlarni tekshiring",
      "errors": {"field": ["Xato izohi"]},
      "request_id": "uuid"
    }

7. Statuslar: 200 GET/PATCH, 201 create, 204 delete, 400 validation, 401 token, 403 permission, 404 not found, 409 conflict, 413 file too large, 429 rate limit.

## 6. Auth va xavfsizlik

- Production faqat HTTPS domen orqali ishlasin; HTTP IP’da JWT yuborilmasin.
- Access token qisqa TTL (10–15 daqiqa), refresh rotation va revoke/blacklist.
- Refresh tokenni imkon qadar HttpOnly/Secure/SameSite cookiega ko‘chirish kerak; localStorage XSS xavfini oshiradi.
- CORS faqat tasdiqlangan frontend originlariga ruxsat bersin.
- Login, refresh, password change, search, chat va upload uchun rate limit.
- Login errorlari user mavjudligini oshkor qilmasin; audit log bo‘lsin.
- Har bir queryset user/group/teacher ownership bilan server-side scope qilinsin. Frontend RoleGuard xavfsizlik mexanizmi emas.
- Admin permission alohida policy/class bilan himoyalansin.
- Password policy, logout/revoke va reset/OTP oqimi.
- Input sanitization, chat max length va ORM parametrizatsiyasi.
- Upload MIME/extension allowlist, size limit, virus scan, random filename, private storage va signed download URL.

## 7. Fayl va media

Frontend file uchun absolute URL, /path yoki relative filenameni qabul qiladi. Buni bittaga standartlashtiring: response’da to‘liq HTTPS download_url qaytarish tavsiya etiladi.

- Kitob va submission fayllari public /media/ bo‘lmasin.
- Download vaqtida ownership/access tekshirilsin.
- Content-Disposition, Content-Type, ETag va cache siyosati.
- Avatar image format/dimensions/size limit.
- Submission duplicate, resubmit, late va max size qoidalari schema’da.

## 8. Swagger/OpenAPI talablari

- OpenAPI 3.0/3.1, title/version/server/contact.
- Bearer JWT security scheme va endpoint-level security.
- Har endpointga summary, description, tags, operationId.
- Request body, query/path parameters, required/nullable, enumlar.
- 200/201/204/400/401/403/404/409/413/429 response schema’lari.
- Pagination, error, user, profile, lesson, grade, attendance, assignment, submission, notification, book va chat schema’lari.
- Role/ownership qoidalari description’da.
- Multipart upload encoding va file constraints.
- Login, refresh, submission, attendance bulk va grade misollari.
- CI’da OpenAPI lint va breaking-change tekshiruvi.

Manzillar: /api/schema/?format=json, /swagger/ yoki /docs/, /api/health/.

## 9. Observability va operatsiya

- request_id request/response/logda.
- Structured JSON logs, 5xx va auth failure alert.
- /api/health/live/ va /api/health/ready/; DB/cache/storage holati.
- Backup, migration rollback, staging/production ajratilishi.
- Request latency/status, active users, queue, upload size va failed-login metrics.
- Audit log: admin CRUD, grade/attendance change, password/role change.
- Indexlar: username, group, subject, due_date, created_at, notification user/read, chat created_at.

## 10. Acceptance checklist

- [ ] API HTTPS domen orqali ishlaydi va .env shu domenni ishlatadi.
- [ ] Schema 200 qaytaradi va barcha frontend endpointlari unda bor.
- [ ] Login, me, refresh, expired-token va permission testlari bor.
- [ ] Student faqat o‘z data scope’ini ko‘radi.
- [ ] Teacher biriktirilgan guruh/fan bilan ishlaydi, davomat yozadi, submission baholaydi.
- [ ] Admin users, groups, directions, subjects, announcements, media va dashboard CRUD’lari bor.
- [ ] Listlar pagination/filter bilan ishlaydi.
- [ ] Errorlar yagona schema’da.
- [ ] Upload security va private download test qilingan.
- [ ] CORS, rate limit, audit log, backup va health checks sozlangan.
- [ ] OpenAPI lint, unit, permission va integration testlar CI’da majburiy.

## 11. Ish tartibi

1. API server/firewall/DNS muammosini hal qilish; health check va Swagger JSON’ni ochish.
2. OpenAPI’ni yagona kontrakt sifatida tasdiqlash; field, pagination va error formatlarini standartlashtirish.
3. Auth, ownership va role permission testlarini yozish.
4. Teacher attendance/grading va Admin users/groups endpointlarini implementatsiya qilish.
5. HTTPS, CORS, rate limit, private storage va audit logni yopish.
6. Frontend servislarini schema bo‘yicha yangilash va end-to-end test qilish.

