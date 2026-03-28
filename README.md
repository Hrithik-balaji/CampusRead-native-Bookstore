# Midnight Books (MERN)

Full-stack academic bookstore and student marketplace built with MongoDB, Express, React (Vite), and Node.js.

## What Is Included

- Academic catalog browsing (department, semester, course-code aware)
- Cart and order placement
- Marketplace listings + rental request flow
- Study groups and faculty recommendation sections
- Recommendation engine endpoints (trending, personalized, context-based)
- Admin analytics dashboard (inventory, revenue, users, moderation)

## Final Setup Instructions

## 1. Prerequisites

- Node.js 18+
- MongoDB Atlas (or local MongoDB)

## 2. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

## 3. Configure Environment Variables

Create backend/.env:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_key
NODE_ENV=development
```

Create frontend/.env:

```env
# Optional in dev. If omitted, frontend uses /api proxy style in dev mode.
VITE_API_URL=http://localhost:5000/api
```

## 4. Seed the Database

```bash
cd backend
npm run seed
```

## 5. Run Services

```bash
# Terminal 1
cd backend
npm run dev

# Terminal 2
cd frontend
npm run dev
```

Frontend: http://localhost:5173  
Backend API: http://localhost:5000/api

## Default Seed Accounts

All seed users use password: password123

- Admin: admin@midnightbooks.com
- Faculty: ramesh.kumar@university.edu
- Faculty: anitha.reddy@university.edu
- Faculty: vikram.singh@university.edu
- Student: vikas@student.edu
- Student: priya@student.edu

## RBAC Summary

- Admin-only:
  - /admin page
  - /api/admin/analytics/*
  - Book create/update/delete APIs
  - Semester and moderation management APIs
- Faculty-or-admin:
  - Create faculty recommendations
- Authenticated users:
  - Orders, wishlist, rental requests, profile
- Public:
  - Catalog browsing, faculty picks read, recommendation discovery endpoints

## Seed Commands

```bash
cd backend
npm run seed
```

## Optional one-time maintenance scripts:

```bash
# Re-hash old plain-text seeded passwords (safe to run once)
node patch-user-passwords.js

# Refresh book image URLs in DB from ISBN-based OpenLibrary covers
node patch-book-images.js
```

## Migration Notes (Existing Project Users)

If you already had data before this final integration pass:

1. Run backend patch scripts once:
   - node patch-user-passwords.js
   - node patch-book-images.js
2. Restart backend after patching.
3. Re-login in browser so cookies/session refresh cleanly.
4. If order creation previously failed:
   - New code now maps order item fields to schema-compatible fields (name/product).
   - Existing old orders still render because frontend now supports both name and title.
5. If recommendation cards opened blank/404 details:
   - Link path is now normalized to /book/:id.

## End-to-End Test Checklist

## Auth + RBAC

- Sign in as admin and access /admin.
- Sign in as faculty and confirm /faculty/dashboard works.
- Sign in as customer and confirm /admin is blocked and redirects.

## Catalog + Cards + Book Details UI

- Home, Explore, Faculty Picks, and Recommendations cards render with covers.
- Broken image URLs gracefully fall back to placeholder UI.
- Book details page cover fallback works.

## Orders + Inventory

- Add book to cart and checkout.
- Confirm order appears in /orders.
- Confirm book stock decreases in admin inventory after checkout.
- Try ordering more than stock and confirm validation error is shown.

## Rentals

- Create rental request from listing details.
- Confirm owner sees request in Dashboard incoming tab.
- Accept request and verify listing status changes to Rented.
- Mark returned and verify listing becomes Available again.

## Recommendations

- /recommendations renders personalized (logged-in) or trending (logged-out).
- Recommendation cards navigate to /book/:id successfully.
- Faculty endorsed section appears when active recommendations exist.

## Analytics

- Admin overview metrics load from /api/admin/analytics/overview.
- Revenue, inventory, users, and academic stats tabs load with real data.

## Final Integration Notes

Key integration fixes applied in this phase:

- Order schema/payload alignment (name/product normalization)
- Inventory decrement on successful order creation
- Recommendation link route normalization (/book/:id)
- Faculty dashboard switched from mock metrics to real recommendation-derived stats
- Auth responses now include department/designation fields
- Improved card/details image fallback rendering consistency

## Next Improvement Roadmap

1. Add transaction/session around stock decrement + order write for stronger concurrency safety.
2. Add dedicated faculty recommendation creation UI outside admin (faculty self-service page).
3. Add automated test suite (API integration + Cypress e2e smoke tests).
4. Add role-aware protected route wrappers on frontend router level.
5. Replace alert/toast placeholders with a unified notification system.
6. Add pagination and search in admin users/faculty recommendations tables.
7. Add image upload pipeline (Cloudinary/S3) with thumbnail generation.

## License

MIT
