# Assignment Requirements and Completion Checklist

This checklist is mapped to the uploaded two-page Sai University project brief. It is a working verification checklist, not a claim that the application has already been tested or deployed.

## Functional requirements

| Brief requirement | Project implementation / evidence to capture | Student verification |
|---|---|---|
| Responsive home page with recent reports and search | `public/index.html`, `public/styles.css`, `public/app.js`; item API sorts by item date | [ ] Run on desktop and mobile viewport; add screenshots |
| Registration, login, logout, protected access | `src/routes/authRoutes.js`, `src/middleware/auth.js`, browser logout in `public/app.js` | [ ] Register, login, logout, test protected endpoint |
| Lost/found report with name, category, description, location, date, optional image | Report form and `POST /api/items`; Multer upload middleware | [ ] Create one lost and one found report; test image upload |
| Keyword/category/location/type filters | `GET /api/items` and listing filter controls | [ ] Test each filter separately and in combination |
| Submit, review, approve/reject claims and update status | `src/routes/claimRoutes.js`; admin claim review panel | [ ] Submit claim; approve one and reject another; record results |
| User dashboard: own listings and claims | `GET /api/items/mine`, `GET /api/claims/mine`; user dashboard | [ ] Verify only the signed-in user's records appear; close/delete a listing |
| Admin dashboard: listings, claims, item status, statistics | `/api/admin/stats`, `/api/admin/items`, admin panel | [ ] Login as admin; update a listing status; review a claim |

## Technical requirements

| Brief requirement | Where demonstrated | Student verification |
|---|---|---|
| Semantic HTML5, forms, validation, responsive CSS | `public/index.html`, `public/styles.css` | [ ] Inspect forms and test required fields on mobile/desktop |
| JavaScript ES6+, DOM and events | `public/app.js` | [ ] Be prepared to explain event handlers and rendering |
| Modules, Fetch, Promises / async-await | ES module script in HTML; `fetch` wrapper and async functions in `public/app.js` | [ ] Explain one API request from browser to server |
| Node.js, Express, middleware and REST APIs | `server.js`, `src/routes/`, `src/middleware/` | [ ] Explain route, middleware, request and response |
| Database connectivity and CRUD | Mongoose models and item/claim routes | [ ] Run CRUD against your own MongoDB database |
| Authentication, authorization and error handling | bcrypt password hashing, JWT middleware, admin role checks, central error middleware | [ ] Test missing token (401), wrong role (403), invalid input (400) |
| Persistent database and security checks | MongoDB, bcrypt, JWT, Helmet, rate limiting, upload limits/type checks | [ ] Confirm data remains after server restart; review production notes |

## API testing and custom feature

- [ ] Import `postman/Campus-Lost-and-Found.postman_collection.json`.
- [ ] Run all 20 requests in order and capture real Postman evidence.
- [ ] The collection covers successful requests, invalid input, item retrieval/update/delete, claim submission/review, and unauthorized/forbidden access.
- [ ] Custom features included: date sorting (newest/oldest) and possible duplicate-item alerts. Confirm with the instructor which feature is accepted/approved.
- [ ] Seed at least 10 sample item records with `npm run seed`.

## Submission deliverables

- [ ] Create your own GitHub repository and push the complete source code (do not commit `.env`, `node_modules`, or uploaded private images).
- [ ] Deploy the application to an instructor-approved cloud host and paste the actual working URL in the report.
- [ ] Transfer the report content into the prescribed Sai University report format. The uploaded brief says this format is mandatory, but the actual template was not supplied with the brief; request it from the instructor.
- [ ] Add genuine screenshots and Postman test evidence to the report / `docs/screenshots/`.
- [ ] Complete AI-use disclosure according to instructor policy.
- [ ] Personalize, understand and test the project; prepare for individual demo and viva.

## Not completed automatically

A ZIP cannot create a GitHub repository in your account, deploy to a cloud host, obtain the official report template, or produce genuine runtime/Postman screenshots without your accounts and test environment. These are marked as student actions above. Do not claim they are complete until you have done them.
