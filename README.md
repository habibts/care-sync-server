# CareSync Server

REST API for CareSync, a telehealth and specialist booking platform.

Built with Node.js, Express 5, TypeScript, MongoDB (Mongoose) and Zod.

## Run it on your computer

You need Node.js 22.18 or newer. It runs the TypeScript files directly.

1. Install the packages: `npm install`
2. Copy `.env.example` to `.env` and fill in your values
3. Start the server: `npm run dev`
4. Open http://localhost:4000/api/health

## Settings

| Name | Required | What it is |
|---|---|---|
| `NODE_ENV` | No | `development` or `production` |
| `PORT` | No | Port of the server, `4000` if empty |
| `CLIENT_URL` | In production | Website that may call the API; separate several with commas |
| `MONGODB_URI` | In production | MongoDB Atlas connection string |

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts `index.js` with nodemon, which restarts it when a file changes |
| `npm run build` | Compiles TypeScript into `dist` |
| `npm start` | Runs the compiled server |
| `npm run typecheck` | Checks the types |
| `npm run lint` | Checks the code style |

## Folders

```
index.js           Start file, loads src/server.ts
src
├── server.ts      Connects to the database and starts the server
├── app.ts         Express app: security, routes, errors
├── config         Settings from .env, database connection
├── middlewares    Code that runs before or after the routes
├── modules        One folder per feature (routes, controller, ...)
├── routes         Lists all the features under /api
└── utils          Small shared helpers
```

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

## Routes

| Method | Address | What it does |
|---|---|---|
| GET | `/api/health` | Shows whether the server and database are working |
