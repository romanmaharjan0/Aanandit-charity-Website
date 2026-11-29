# Aanandit Charity Centre: MERN version

This is the same website as the old ASP.NET Core / SQL Server version, rebuilt on:

| Layer    | Old (.NET)                         | New (MERN)                                   |
|----------|------------------------------------|----------------------------------------------|
| Database | SQL Server (SQLEXPRESS)            | **MongoDB Atlas** (free M0 cluster works)    |
| Backend  | ASP.NET Core MVC + Identity        | **Node.js + Express** (`server/`)            |
| Frontend | Razor views                        | **React** (Vite) (`client/`)                 |
| Images   | `wwwroot/uploads` on disk          | Stored inside MongoDB (GridFS), so nothing to back up separately |

Everything from the old site is carried over: all public pages, the contact / volunteer / donation forms, the admin dashboard, content editing with image upload, the inbox, homepage settings, users and the four roles (Administrator, ContentManager, EventsEditor, VolunteerEditor). The URLs are the same (`/About`, `/Programs`, `/Home/Details/…`, `/Account/Login`, `/Admin/…`), and the same CSS and images are used, so it looks the same.

## 1. Create the MongoDB Atlas database (free)

1. Sign up at https://www.mongodb.com/cloud/atlas and create a **free M0 cluster**.
2. **Database Access** → add a database user with a strong password.
3. **Network Access** → add your IP address (for hosting on Render, add `0.0.0.0/0`).
4. **Database** → **Connect** → **Drivers** → copy the connection string. Add the database name `aanandit` before the `?`:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/aanandit?retryWrites=true&w=majority`

## 2. Run it on your computer

Needs Node.js 20 or newer (https://nodejs.org).

```powershell
cd mern
copy server\.env.example server\.env     # then open server\.env and paste MONGODB_URI and a JWT_SECRET
npm run install:all

cd server
npm run init-db          # creates settings + the 5 starter programs (safe to re-run)
npm run create-admin     # asks for your email and a private password
cd ..
```

Then start both halves (two terminals):

```powershell
npm run dev:server      # API on http://localhost:5000
npm run dev:client      # website on http://localhost:5173
```

Open http://localhost:5173. Staff login: http://localhost:5173/Account/Login

## 3. Move your existing data from SQL Server (optional)

This copies all content, enquiries, settings, uploaded images **and staff accounts** into Atlas. Staff keep their current passwords (old ASP.NET password hashes are understood and upgraded on first login).

```powershell
cd mern\migration
powershell -ExecutionPolicy Bypass -File .\export-sqlserver.ps1     # writes migration\export\*.json
cd ..\server
npm run import-sql
```

The import reads images from `..\Aanandit.Web\wwwroot\uploads` by default (`--uploads <folder>` to change). Running it twice does not create duplicates. Add `--replace` to wipe the MongoDB data first. Delete the `migration\export` folder afterwards: it contains password hashes.

## 4. Put it online cheaply

The server also serves the built React site, so you only need **one Node web service + Atlas free tier**.

**Render (free tier):**
1. Push the `mern` folder to a GitHub repository.
2. On https://render.com → **New → Blueprint** → choose the repo. `render.yaml` sets everything up.
3. When asked, paste your `MONGODB_URI`. `JWT_SECRET` is generated automatically.
4. Run `init-db`, `create-admin` and `import-sql` from your own PC. They only need `server/.env` pointing at the same Atlas database, so whatever you set up locally is live on the hosted site too.

Free Render services go to sleep when idle, so the first visit after a quiet period takes ~30–60 seconds. The cheapest paid plan removes that.

**Any other Node host** (Railway, a VPS, cPanel "Setup Node.js App", etc.):

```bash
npm run build     # installs both halves and builds client/dist
npm start         # serves API + website on $PORT
```

Set environment variables `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET` (48+ random characters; see `.env.example`).

## Project structure

```
mern/
  server/                 Node + Express API
    src/index.js          app setup, security headers, serves client/dist in production
    src/models/           Mongoose models: Content, Submission, SiteSettings, User
    src/routes/           public.js (pages + forms), auth.js (login), admin.js (CMS), uploads.js (images)
    src/middleware/auth.js  session cookies + role checks
    scripts/              init-db, create-admin, import-sql
  client/                 React (Vite)
    src/pages/            public pages + admin/ pages
    src/layouts/          public site layout, admin layout
    src/styles/           the original site.css and public.css
    public/images/        the original logo and hero photos
  migration/              SQL Server → JSON export script
  render.yaml             Render hosting blueprint
```

## Security (kept from the old site)

- Passwords: 12+ characters with upper/lower/number/symbol, stored as bcrypt hashes. 5 wrong attempts lock the account for 5 minutes.
- Sessions: HttpOnly, SameSite=Strict cookie (8 hours). Disabling a user or changing their role/password signs them out immediately.
- CSRF: state-changing API calls require a custom header plus the SameSite cookie.
- Forms: 8 submissions per minute per IP, honeypot field, server-side validation.
- Uploads: real JPG/PNG/WebP signature check, 10 MB limit, random file names.
- Roles are enforced on the server for every admin request.
- Security headers via Helmet.

## Differences to know about

- The site is a React single-page app. Pages render in the browser, which search engines handle well today, but if SEO becomes important later a server-rendered setup (e.g. Next.js) can be added.
- New content gets MongoDB ids in its URL (`/Home/Details/6650…`). Old numeric links from the SQL site still work after importing.
- As before: no payment gateway, no outbound email, no password-reset email.
