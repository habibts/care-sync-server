# CareSync Server

REST API for CareSync, a telehealth and specialist booking platform.

**Live API:** https://care-sync-server-beta.vercel.app/api/health

**Website:** https://care-sync-client-ruddy.vercel.app ([code](https://github.com/habibts/care-sync-client))

Built with Node.js, Express 5, JavaScript, MongoDB (Mongoose) and Zod.

## Run it on your computer

You need Node.js 22.18 or newer.

1. Install the packages: `npm install`
2. Copy `.env.example` to `.env` and fill in your values
3. Add the starter departments, doctors, slots and test logins: `npm run seed`
4. Start the server: `npm run dev`
5. Open http://localhost:4000/api/health

## Test logins

`npm run seed` adds these accounts. They are for trying the site, so don't use them for real data.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@caresync.com` | `Admin@1234` |
| Doctor | `doctor@caresync.com` | `Doctor@1234` |
| Patient | `patient@caresync.com` | `Patient@1234` |

## Settings

| Name | Required | What it is |
|---|---|---|
| `NODE_ENV` | No | `development` or `production` |
| `PORT` | No | Port of the server, `4000` if empty |
| `CLIENT_URL` | In production | Website that may call the API; separate several with commas. The first one handles login |
| `MONGODB_URI` | In production | MongoDB Atlas connection string |
| `STRIPE_SECRET_KEY` | For payments | Stripe secret key in test mode, starts with `sk_test_` |
| `STRIPE_WEBHOOK_SECRET` | No | Lets Stripe report payments itself, starts with `whsec_` |
| `GEMINI_API_KEY` | For the assistant | Key from Google AI Studio |
| `GEMINI_MODEL` | No | Gemini model, `gemini-3.5-flash-lite` if empty |
| `IMGBB_API_KEY` | For photos | Key from api.imgbb.com |

## Put it online with Vercel

1. In MongoDB Atlas, under Network Access, allow `0.0.0.0/0`, because Vercel has no fixed address
2. Import this repository in Vercel. It finds Express in `index.js` by itself, so no build settings are needed
3. Add the settings above, without `PORT` and `NODE_ENV`. `CLIENT_URL` is the address of the website
4. Open `/api/health`. It should say that the database is connected
5. Optional: in Stripe, add the webhook `https://<this API>/api/payments/webhook` with the event `checkout.session.completed`, save its secret as `STRIPE_WEBHOOK_SECRET` and deploy again

The starter doctors have open times for 14 days. Run `npm run seed` on your computer again to add more.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts `index.js` with nodemon, which restarts it when a file changes |
| `npm start` | Runs the server without nodemon, for the hosting site |
| `npm run seed` | Adds the starter departments and doctors from `starter-data.json`, with slots for 14 days and the test logins. Run it again later to add slots for new days. Nothing else is changed |
| `npm run lint` | Checks the code style |

## Code

All the code is in `index.js`, in this order:

1. Settings from `.env`
2. MongoDB connection and models
3. Helpers
4. Middleware: security, CORS, login and role checks
5. API routes
6. Errors
7. Start

## Answers

Success:

```json
{ "success": true, "message": "CareSync API is running", "data": {} }
```

Error:

```json
{ "success": false, "message": "No route for GET /api/unknown" }
```

Lists also have `meta` with the page numbers. Form errors also have `errors`, one for each field.

## Login and roles

People log in on the website (`care-sync-client`). For each request to a private route, the website sends a token that lasts 5 minutes:

```
Authorization: Bearer <token>
```

The website signs the token with a private key. This API checks it with the website's public key, from `/api/auth/jwks`, so the two share no secret.

| Answer | Meaning |
|---|---|
| `401` | No token, or it is wrong, changed or expired |
| `403` | Logged in, but with the wrong role |
| `503` | The website didn't answer, so the token can't be checked |

The checks are `requireAuth` and `requireRole` in `index.js`.

## Routes

| Method | Address | Who | What it does |
|---|---|---|---|
| GET | `/api/health` | Everyone | Shows whether the server and database are working |
| GET | `/api/doctors` | Everyone | Doctors, with search, filters, sorting and pages |
| GET | `/api/doctors/:id` | Everyone | One doctor's full profile |
| GET | `/api/doctors/:id/slots` | Everyone | The doctor's coming slots, open and booked |
| GET | `/api/departments` | Everyone | Departments with their number of doctors, lowest fee and cities |
| GET | `/api/clinics` | Everyone | Clinics where the doctors work |
| GET | `/api/users/me` | Logged in | The person's own account |
| PATCH | `/api/users/me` | Logged in | Changes their name, phone, date of birth, gender, city and bio |
| PUT, DELETE | `/api/users/me/photo` | Logged in | Changes or removes their photo (JPG, PNG or WebP, 2 MB) |
| PUT | `/api/doctor-profile/license` | Doctor | Saves the medical license (PDF, JPG or PNG, 5 MB) |
| PUT | `/api/appointments/:id/attachment` | Doctor | Adds a file to a visit (PDF, JPG or PNG, 5 MB) |
| GET | `/api/documents/:id` | Its owner | Opens a license or visit file. Admins can open licenses |
| POST | `/api/appointments` | Patient | Books a slot: `slotId`, `startsAt`, `reason`, `symptoms`. A taken time answers 409 |
| GET | `/api/appointments/me` | Patient | The patient's own appointments |
| GET | `/api/appointments/:id` | Patient | One of their own appointments |
| PATCH | `/api/appointments/:id/cancel` | Patient | Cancels a pending appointment and opens the slot again |
| GET | `/api/appointments/doctor` | Doctor | The doctor's patients, from today on |
| PATCH | `/api/appointments/:id` | Doctor | Marks the attendance, or starts the visit |
| PUT | `/api/appointments/:id/video-link` | Doctor | Adds the call link to a paid online visit. An empty `videoLink` removes it |
| POST | `/api/appointments/:id/prescription` | Doctor | Saves `medicines` and `advice`, and completes the visit |
| POST | `/api/payments/checkout` | Patient | Opens the Stripe payment page for an `appointmentId` |
| POST | `/api/payments/confirm` | Patient | Checks with Stripe if a `sessionId` is paid, and confirms the appointment |
| POST | `/api/payments/webhook` | Stripe | Stripe reports a finished payment here |
| GET | `/api/payments/me` | Patient | The patient's own payments |
| GET | `/api/payments/:id` | Patient | One of their own payments, for the receipt |
| GET | `/api/payments/:id/receipt` | Patient | The receipt of a paid visit as a PDF file |
| POST | `/api/reviews` | Patient | Reviews a completed visit: `appointmentId`, `rating`, `comment` |
| GET | `/api/doctors/:id/reviews` | Everyone | The doctor's newest reviews |
| GET | `/api/reviews/featured` | Everyone | The newest good reviews, for the homepage |
| GET | `/api/analytics/public` | Everyone | Completed visits, verified doctors, clinics and satisfaction |
| POST | `/api/ai/chat` | Everyone | The assistant's answer to a `message`, with a department and doctors |
| POST | `/api/contact` | Everyone | Sends a message or opens a support ticket |
| GET | `/api/analytics/operator` | Doctor | Total revenue, visits per month and average rating |
| GET | `/api/doctor-profile` | Doctor | The doctor's own profile and its status |
| PUT | `/api/doctor-profile` | Doctor | Sends the application, or edits an approved profile |
| GET | `/api/slots` | Doctor | The doctor's own slots |
| POST | `/api/slots` | Doctor | Adds a slot: `startsAt`, `endsAt`, `fee`, `mode`. Overlapping times are refused |
| PATCH | `/api/slots/:id` | Doctor | Changes a slot that isn't booked |
| DELETE | `/api/slots/:id` | Doctor | Removes a slot that isn't booked |
| GET | `/api/admin/overview` | Admin | Total revenue, users, active appointments and top specialties |
| GET | `/api/admin/applications` | Admin | Doctors who wait for approval |
| PATCH | `/api/admin/applications/:id` | Admin | `decision`: `approve`, or `reject` with a `reason` |
| GET | `/api/admin/doctors` | Admin | Active and suspended doctors |
| PATCH | `/api/admin/doctors/:id` | Admin | Verified badge, suspend or reactivate |
| GET | `/api/admin/users` | Admin | All users. Filters: `role`, `search`, `page`, `limit` |
| PATCH | `/api/admin/users/:id/role` | Admin | Changes someone else's role |
| GET | `/api/admin/appointments` | Admin | All appointments. Filters: `status` (also `active`), `search`, `page`, `limit` |
| GET | `/api/admin/payments` | Admin | All payments. Filters: `status`, `search`, `page`, `limit` |
| POST | `/api/admin/departments` | Admin | Adds a department |
| PATCH | `/api/admin/departments/:id` | Admin | Changes a department |
| DELETE | `/api/admin/departments/:id` | Admin | Removes a department without doctors |
| GET | `/api/admin/messages` | Admin | Messages and tickets. Filters: `type`, `status`, `search`, `page`, `limit` |
| PATCH | `/api/admin/messages/:id` | Admin | Closes a message or opens it again |

### Filters for `/api/doctors`

Use any of them together. A doctor must match all of them.

| Name | Example | What it does |
|---|---|---|
| `search` | `heart` | Finds text in the name, specialization, clinic, department or treated conditions |
| `department` | `cardiology` | Department slug |
| `city` | `Dhaka` | Capital letters don't matter |
| `mode` | `online` | `online` or `in-person` |
| `minFee`, `maxFee` | `500`, `1500` | Fee in BDT |
| `minRating` | `4.5` | Rating from 0 to 5 |
| `sort` | `fee-asc` | `recommended`, `rating`, `fee-asc`, `fee-desc`, `experience` or `available` |
| `page`, `limit` | `2`, `6` | Page number and doctors per page (at most 50) |

Example: `/api/doctors?department=cardiology&minFee=1000&maxFee=1500&sort=rating&page=1`
