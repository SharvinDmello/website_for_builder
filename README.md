# Construction Company Website Template

A website and admin panel for a construction or architecture company. All company details, projects and prices in this repository are placeholders.

It runs without a database: until you connect Firebase, the public pages show the sample content in `src/lib/demoData.js`.

## Features

- Home page with hero, about, services, projects, packages and contact sections
- Project portfolio with category and status filters, plus a page per project
- Enquiry form and timed enquiry popup
- Email notifications for new enquiries
- Admin panel for projects, packages, categories, enquiries, site settings and account details
- Responsive layout

## Tech stack

- Next.js 16 (App Router) and React 19
- Firebase Authentication and Cloud Firestore
- GSAP for animation, Lucide for icons
- Nodemailer (Gmail) for email
- Global CSS, inline styles and Tailwind CSS 4

## Quick start

Requires Node.js 20.9 or newer.

```bash
git clone https://github.com/your-username/your-repo.git
cd your-repo
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>.

To see the admin panel, go to `/admin/login` and use the password `admin123`. Demo mode shows sample data and saves nothing.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Test the upload login check |

## Environment variables

Put real values in `.env.local`, which git ignores. Never put them in `.env.example`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_*` | Web app config from Firebase project settings |
| `EMAIL_USER` | Gmail address that sends notifications |
| `EMAIL_PASS` | Gmail app password for that address |
| `NEXT_PUBLIC_DEMO_ADMIN_PASSWORD` | Demo admin password, shown on the login page. Ignored once Firebase is connected, so never reuse a real password |

Demo mode turns off when `NEXT_PUBLIC_FIREBASE_PROJECT_ID` is no longer `your-project-id`. Restart the server after changing any value.

## Connect Firebase

1. Create a project in the [Firebase console](https://console.firebase.google.com) and add a web app.
2. Enable **Authentication > Email/Password** and create a **Firestore** database.
3. Copy the web app config into `.env.local`.
4. Put your project ID in `.firebaserc`, then deploy the security rules:

   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules
   ```

5. Create your admin user under **Authentication > Users** and copy its UID.
6. In Firestore, create the document `users/<UID>` with the string fields `uid`, `email`, `fullName` and `role`. Set `role` to `admin`.
7. Sign in at `/admin/login`, then fill in **Website Settings** and add categories, projects and packages.

Firestore collections: `users`, `projects`, `categories`, `packages`, `enquiries` and `settings`.

## Add your branding

| What | Where |
| --- | --- |
| Logo and icons | `public/images/logo_design.png`, `src/app/icon.png`, `public/favicon.ico` |
| Page title and description | `src/app/layout.js` |
| Company name | Search `src` for `Your Company`, `YOUR COMPANY` and `YOUR <span` |
| City and state | Search `src` for `Your City` and `Your State` |
| Hero statistics (`00+`) | `src/components/HeroSection.js` |
| About text | `src/components/AboutSection.js` |
| Contact details and social links | Admin panel, or `src/lib/demoData.js` in demo mode |
| Colours | Variables at the top of `src/app/globals.css` |

## Project structure

```text
src/app/          Pages, admin panel and API routes
src/components/   Shared UI and home page sections
src/contexts/     Authentication state
src/hooks/        Site settings hook
src/lib/          Firebase setup and demo content
public/           Images and uploads
firestore.rules   Database security rules
```

## Hosting checklist

### Demo site (no database)

1. Import the repository into a Node.js host such as Vercel. The build command is `npm run build` and the start command is `npm start`.
2. Add `NEXT_PUBLIC_DEMO_ADMIN_PASSWORD` to the host's environment variables. `.env.local` is not in git, so the host cannot see it.
3. Deploy, then check that `/admin/login` accepts the demo password.

The demo password is visible to every visitor. Never use a real password for it.

### Real site

Do these in order:

1. Follow [Connect Firebase](#connect-firebase), including deploying `firestore.rules`. The rules protect your data, and the upload login check depends on them.
2. Add every variable from `.env.example` except the demo password to your host, using real values. Set `EMAIL_PASS` to a Gmail app password, not your normal password.
3. Redeploy after changing any `NEXT_PUBLIC_` variable. These values are fixed at build time.
4. Use a strong, unique password for the admin account.
5. Sign in and fill in **Website Settings**. Add your admin login email to **Recipient Emails**: enquiry alerts go there, and "Forgot Password" only works for addresses on that list.
6. Replace all placeholder text and images. See [Add your branding](#add-your-branding).
7. Read the known limits below and fix the ones that affect you.

### Test after every deployment

- [ ] The site opens over `https://`
- [ ] Home, projects, project details and contact pages load, also on a phone
- [ ] `/admin` sends logged-out visitors to the login page
- [ ] On a real site, the demo password is rejected and no demo password is shown
- [ ] An enquiry from the contact page appears in the admin panel and arrives by email
- [ ] A project can be added with an image, and the image shows on the public site
- [ ] "Forgot Password" sends an email

### Rules to keep

- Never commit `.env.local` or real passwords. If one is ever pushed, change it straight away.
- Only set `role` to `admin` for people you trust, and do it in the Firebase console.
- Run `npm test` and `npm run build` before pushing changes.
- Redeploy `firestore.rules` whenever you edit it. Pushing to GitHub does not update Firebase.
- Back up Firestore regularly.

### Known limits

- **Image uploads:** files are saved to `public/uploads`. This fails on hosts with a read-only filesystem, such as Vercel. On other hosts, `next start` does not serve files added after the build. Use online storage, such as Firebase Storage, for a real site.
- **Enquiries without an email:** the contact form allows them, but `/api/contact` rejects them, so they are saved with no notification.
- **Recipient emails are public:** anyone can read `settings/general` under the current rules.
- **Spam:** anyone can create enquiries directly in Firestore. The limit of 5 emails per hour per visitor is kept in memory, so it resets on restart and is not shared between servers.
