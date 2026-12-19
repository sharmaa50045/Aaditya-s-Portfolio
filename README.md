# Aaditya Sharma — Portfolio + Admin panel

App-like portfolio for **Aaditya Sharma, Full Stack Developer (MERN)**, with a built-in admin panel at **`/admin`** to edit every piece of content and read contact-form messages, with no code changes needed.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion · GSAP · Lenis · MongoDB · react-hook-form + zod · Resend

---

## 1. Run it locally

Requires **Node.js 20.9+** (22 LTS recommended). Works the same on Windows, macOS and Linux.

```bash
npm install
npm run dev          # http://localhost:3000
```

**Windows:** create the env file with `copy .env.example .env.local` (Command Prompt) or `Copy-Item .env.example .env.local` (PowerShell).

- Site: http://localhost:3000
- Admin: http://localhost:3000/admin. In development the password is **`admin`** until you set `ADMIN_PASSWORD`.

In development, admin edits and messages are saved to a local `.data/` folder, so you can try everything without a database.

## 2. Set up the database (MongoDB Atlas, free)

1. Create a free account at https://www.mongodb.com/atlas and create a **free (M0) cluster**.
2. **Database Access** → add a user with a password.
3. **Network Access** → add `0.0.0.0/0` (needed for Vercel).
4. **Connect → Drivers** → copy the connection string into `MONGODB_URI` and replace `<password>`.

5. Put it in `.env.local` as `MONGODB_URI=...` and run:

   ```bash
   npm run db:check
   ```

   This connects, creates the indexes and tells you what's stored. If something is wrong, it prints a hint (wrong password, IP not allowed, bad address).

6. Start the app, sign in at `/admin` and press **Save changes** once. Your content is now in the database (collections `content` and `messages` in the `portfolio` database).

The admin **Overview** always shows the live database status: connected, not configured, or the exact problem with a fix. If the database is ever unreachable, the public site keeps working with the last content it had.

## 3. Environment variables

Copy `.env.example` to `.env.local` (local) and add the same values in **Vercel → Settings → Environment Variables**.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes | Your live URL (SEO, sitemap, social previews). |
| `ADMIN_PASSWORD` | yes | Password for `/admin`. Use a long one. |
| `ADMIN_SECRET` | yes | 32+ random characters for signing the login session. Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `MONGODB_URI` | yes | MongoDB connection string. Without it, production is read-only. |
| `MONGODB_DB` | no | Database name (default `portfolio`). |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | no | Also email each contact message to you via Resend. Messages are always saved to the admin inbox either way. |
| `CONTENT_STORE=file` | no | Only for a VPS with a persistent disk: store content in `.data/` instead of MongoDB. Don't use on Vercel. |

## 4. Deploy to Vercel

1. Push this folder to a GitHub repo.
2. Vercel → **Add New → Project → Import** the repo.
3. Add the environment variables above, then **Deploy**.
4. Open `https://your-site/admin`, sign in, and edit. Saving updates the live site within seconds.

---

## Using the admin panel

| Section | What you can do |
| --- | --- |
| **Overview** | Unread messages, project counts, latest messages. |
| **Profile & about** | Name, headline, intro, rotating technologies, open-to-work status, resume link, about text, the numbers row, search description, footer. |
| **Projects** | Add, edit, reorder, hide/show, feature, delete. Each project has its case study, highlights, tech stack, links, an optional screenshot URL and illustration colours. |
| **Experience** | Roles (these also feed the hero's git log), education, certifications, languages. |
| **Skills & services** | Toolkit groups and the "What I build" list. |
| **Contact & links** | Email, phone, WhatsApp number and message, GitHub, LinkedIn. |
| **Inbox** | Read, reply (opens your email app), mark read/unread, delete. |

Edits stay as a draft until you press **Save changes** (or Ctrl/Cmd+S). **Discard** reverts the draft. You'll be warned before leaving with unsaved changes.

**Projects on the site** scroll sideways: three cards on desktop, two on tablet, and one on phones with the next card peeking in from the edge. Arrow buttons and a progress bar appear whenever there are more projects than fit.

**Project screenshots:** put images in `/public/projects/` and use `/projects/name.png`, or paste any `https://` image link. Without one, a styled illustration is drawn.

**Resume:** replace `public/Aaditya_Sharma_Resume.pdf` (currently a placeholder) with your real resume, or set a different link in Profile.

## Editing design (code)

- **Colours:** CSS variables at the top of `app/globals.css`. Sections switch between `tone-cream`, `tone-dark` and `tone-accent`.
- **Fonts:** Manrope (headings), DM Sans (body) and JetBrains Mono (hero terminal only), self-hosted from `app/fonts` via `next/font/local`.
- **Default content / schema:** `lib/default-content.ts` and `lib/content-schema.ts`. When you add a new field, add it to both.

## Project structure

```
app/
  page.tsx                 public site (static, regenerated when you save in /admin)
  admin/                   admin panel + login (not indexed by search engines)
  api/contact              contact form → inbox (+ optional email)
  api/admin/*              login, logout, content, messages (all require the admin session)
components/
  screens/                 Home, About, Work, Journey, Contact
  BottomNav, NavProvider   the floating pill nav, scroll sync, swipe, Lenis
  GitLog                   hero terminal built from your experience + projects
  admin/                   admin shell, editors, inbox, form kit
lib/
  content-schema.ts        zod schema for all content (validated on every save)
  default-content.ts       seed content
  store.ts                 MongoDB / file storage
  auth.ts                  signed-cookie admin session
```

## Security notes

- The session is an HMAC-signed, httpOnly, SameSite=Lax cookie that lasts 7 days. Every admin API route checks it.
- Login is rate-limited (8 tries / 15 min per IP) and uses a constant-time password compare.
- All saved content is validated with zod before it's stored. The contact form has a honeypot and a rate limit.
- Rate limits are in-memory per server instance. For heavier traffic, move them to a shared store such as Upstash Redis.
