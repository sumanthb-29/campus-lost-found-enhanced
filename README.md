# Campus Lost and Found Portal — Sai University

A full-stack starter implementation for the Sai University B.Tech Web Technology and Internet Programming individual project (Academic Year 2026–2027). The original assignment brief is included at `assignment/Original_Sai_University_Project_Brief.pdf`.

> **Academic integrity:** This package was prepared with AI assistance. You must review and understand the code, personalize it, run it, test it, capture genuine evidence, disclose AI assistance as required, and be ready to explain or modify it in your individual viva. Do not submit unverified claims as test results.

## 1. Assignment requirements covered in the package

- Responsive home page with recently reported lost/found items and search.
- User registration, login, logout and protected access.
- Lost/found reports with item name, category, description, location, date and optional image.
- Keyword, category, location and listing-type filters; newest/oldest sorting.
- Claim submission and admin approval/rejection with item status updates.
- User dashboard for personal listings and claims; users can close/delete their own listings.
- Admin dashboard for listings, claims, item status and basic statistics.
- Semantic HTML5, forms, validation, responsive CSS, JavaScript ES modules, DOM events, Fetch API and async/await.
- Node.js, Express, middleware, REST API routes, MongoDB persistence and CRUD operations.
- Password hashing, JWT authentication, role authorization, centralized errors, Helmet, rate limiting and image upload limits.
- Two custom features: date sorting and possible duplicate-title alerts. Confirm with your instructor which feature they want you to demonstrate/approve.
- Seed data for at least 10 item records, plus illustrative sample images.
- Postman collection with 20 ordered requests and assertions.
- GitHub, deployment, report and viva guidance.

See `docs/REQUIREMENTS-COMPLIANCE.md` for a requirement-by-requirement checklist.

## 2. Prerequisites

1. Install Node.js 18 or later from <https://nodejs.org/> (LTS recommended). npm is installed with Node.js.
2. Install MongoDB Community Server locally, or create a MongoDB Atlas database.
3. Optional: install MongoDB Compass and Postman.

## 3. Windows PowerShell — exact setup

Open PowerShell in the extracted folder that contains `server.js` and `package.json`.

```powershell
npm install
npm run setup:env
notepad .env
```

In `.env`, confirm these settings for a local MongoDB Community Server:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/campus_lost_found
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=1d
ADMIN_EMAIL=admin@saiuniversity.edu
ADMIN_PASSWORD=ChangeMe123!
```

Save `.env`. The filename must be exactly `.env` (not `.env.txt`) and it must be in the same folder as `server.js`.

### Start local MongoDB on Windows

- Open Windows Services (`Win + R`, type `services.msc`).
- Find **MongoDB Server** and choose **Start**. If it is not listed, install MongoDB Community Server first.
- Alternatively, use MongoDB Atlas: replace `MONGODB_URI` with your Atlas connection string and allow your current IP in Atlas Network Access.

Then run:

```powershell
npm run check
npm run seed
npm run dev
```

Open <http://localhost:5000>.

**Important:** `npm run dev` now runs `node server.js` directly, so it does not depend on a globally installed `nodemon`. For auto-restart development after `npm install`, use `npm run dev:watch`.

## 4. macOS / Linux setup

```bash
npm install
npm run setup:env
# Edit .env and set MONGODB_URI and a strong JWT_SECRET
npm run seed
npm run dev
```

Open <http://localhost:5000>.

## 5. Troubleshooting

### `'npm' is not recognized`
Install Node.js LTS, close all terminal windows, reopen PowerShell, then check `node -v` and `npm -v`.

### `'nodemon' is not recognized`
This package's default `npm run dev` does not need nodemon. First run `npm install`, then `npm run dev`. Optional watcher: `npm run dev:watch`.

### `MONGODB_URI` is undefined / missing
Run `npm run setup:env`, then `notepad .env`. Check that the variable name is exactly `MONGODB_URI`, the file is named `.env`, and it is beside `server.js`. Restart the server after saving.

### `ECONNREFUSED 127.0.0.1:27017`
The `.env` URI is being read, but the local MongoDB service is not running or uses another port. Start MongoDB in Windows Services, or use a valid Atlas connection string.

### `JWT_SECRET` configuration error
Set `JWT_SECRET` in `.env` to a private random value at least 24 characters long. Never share it or commit `.env` to GitHub.

### `npm run seed` fails
Check MongoDB is running, the URI is correct, the database user/IP is allowed if using Atlas, and `npm install` completed.

## 6. Demo accounts

- Student: `student@saiuniversity.edu` / `Student123!`
- Admin: `admin@saiuniversity.edu` / the password configured by `ADMIN_PASSWORD` (default for a newly seeded database: `ChangeMe123!`).

Change the default admin password before deployment. If an admin account already exists, the seed script does not reset its password. Demo credentials are for local coursework only.

## 7. Postman API testing

1. Start the server and run `npm run seed`.
2. Import `postman/Campus-Lost-and-Found.postman_collection.json` into Postman.
3. Run requests in order. The collection creates a unique QA user and captures tokens and item/claim IDs automatically.
4. If you changed the admin email/password in `.env`, update `adminEmail` and `adminPassword` collection variables.
5. Capture actual Postman screenshots and record outcomes in `docs/test-evidence.md`. The expected assertions are not evidence until executed.

## 8. API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |
| POST | `/api/auth/register` | Public | Register |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | User | Current user |
| GET | `/api/items` | Public | Search/filter/sort reports |
| GET | `/api/items/:id` | Public | Retrieve report |
| POST | `/api/items` | User | Create report with optional image |
| GET | `/api/items/mine` | User | Own reports |
| PATCH | `/api/items/:id` | Owner/Admin | Edit report |
| DELETE | `/api/items/:id` | Owner/Admin | Delete report |
| PATCH | `/api/items/:id/status` | Admin | Update item status |
| POST | `/api/claims` | User | Submit claim for open found item |
| GET | `/api/claims/mine` | User | Own claims |
| GET | `/api/claims` | Admin | Review all claims |
| PATCH | `/api/claims/:id` | Admin | Approve/reject claim |
| GET | `/api/admin/stats` | Admin | Dashboard statistics |
| GET | `/api/admin/items` | Admin | Manage listings |

Full details and examples: `docs/api.md`.

## 9. Project structure

```text
assignment/             Original assignment brief PDF
public/                 HTML, CSS, ES module JS and sample item images
src/models/             User, Item and Claim Mongoose schemas
src/routes/             Auth, item, claim and admin REST routes
src/middleware/         JWT auth and image upload validation
seed/                   Idempotent seed script (10 sample records)
postman/                20-request API test collection
scripts/                Environment setup and project check scripts
docs/                   Requirements, architecture, database, API, tests, report, deployment
uploads/                User-uploaded photos (not committed to Git)
server.js               Express application and MongoDB startup
```

## 10. Security and production notes

Passwords are hashed with bcrypt. JWT middleware protects private routes; admin routes check roles. Helmet, API rate limiting, image type and 3 MB size checks are enabled. For production, configure HTTPS, a strong secret, restrictive CORS, managed image storage (Cloudinary/S3 or equivalent), stricter validation, secure token storage, backups and monitoring. The browser demo stores JWT in localStorage for coursework simplicity; this is not the recommended choice for a high-security production system.

## 11. GitHub and deployment

Follow `docs/deployment.md`. Create your own GitHub repository, push the source, deploy to a cloud platform approved by your instructor, configure environment variables, test the live URL and paste the actual repository/deployment links into your report. This ZIP does not create accounts or deploy on your behalf.

## 12. Project report

Start with `docs/PROJECT-REPORT-DRAFT.md` and the compliance checklist. The brief explicitly requires the prescribed Sai University report format, but the uploaded assignment PDF does not contain the official template. Request the official template from your instructor and transfer the report content into it. Add genuine screenshots, test evidence, GitHub URL and deployed URL.

## 13. Sample images and sample records

`public/assets/items/` contains ten original illustrative sample images. They are demonstration artwork, not photographs of actual campus property. `npm run seed` inserts at least ten sample records with corresponding image paths; it adds any missing sample titles without duplicating existing titles.

## 14. AI disclosure and individual viva

Complete `docs/ai-disclosure.md` accurately. Customize the project, review each route/model/function, run the application, capture your own evidence and prepare to explain the database, API flow, authentication, claim workflow and custom feature. Your instructor may ask you to make a small live code modification.
#   c a m p u s - l o s t - f o u n d - e n h a n c e d  
 #   c a m p u s - l o s t - f o u n d - e n h a n c e d  
 #   c a m p u s - l o s t - f o u n d - e n h a n c e d  
 