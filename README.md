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

Requires Node.js 22 or newer (needed by `firebase-admin`).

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

## Environment variables

Put real values in `.env.local`, which git ignores. Never put them in `.env.example`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_*` | Web app config from Firebase project settings |
| `EMAIL_USER` | Gmail address that sends notifications |
| `EMAIL_PASS` | Gmail app password for that address |
| `NEXT_PUBLIC_DEMO_ADMIN_PASSWORD` | Demo admin password, shown on the login page. Ignored once Firebase is connected, so never reuse a real password |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | Optional and unused by the UI. Read the security notes before setting it |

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

## Before going live

- `/api/upload` has no login check. Add one before deploying publicly.
- `/api/auth/reset-password-otp` has no attempt limit. Remove it, or secure it before setting `FIREBASE_SERVICE_ACCOUNT_KEY`.
- Notification emails in `settings/general` are publicly readable under the current rules.
- Uploads are written to `public/uploads`. Hosts with a read-only filesystem, such as Vercel, need external storage instead.
- Email is optional on the contact form, but `/api/contact` requires it, so enquiries without one are saved with no notification.
