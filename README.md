# LifeFlow

LifeFlow connects people in Bangladesh with blood donors and helps requesters, donors, volunteers, and administrators follow requests from publication to completion.

- [Live website](https://lifeflowbd.vercel.app/)
- [Live API readiness](https://lifeflow-server-eta.vercel.app/api/health/ready)
- [Client repository](https://github.com/ahmed-shahriar04/lifeflow-client)
- [Express API repository](https://github.com/ahmed-shahriar04/lifeflow-server)

## What you can do

- Register as a donor, complete a profile, upload a photo, and choose whether your profile appears in donor search.
- Search by blood group, district, and upazila, browse paginated profiles, and export search results as PDF. The public list omits contact details.
- Create, view, edit, and delete permitted blood requests. Eligible signed-in users can confirm a pending request. The request leaves the public pending list once a donor is assigned.
- Use the donor, volunteer, or admin workspace. Donors can apply to volunteer. Admins review applications and manage users. Admins and volunteers can manage requests according to their permissions and review funding history.
- Contribute with Stripe Checkout and see payment status and verified funding history. Staff can browse live and test history separately.
- Ask LifeFlow AI general questions about blood donation, use the contact form, and switch between light and dark themes.

Donor search starts with an empty results area. Select a blood group, district, and upazila and submit the form to load matching profiles. When no available donor matches, the app can show explicitly labeled evaluation profiles for that same selection. The request directory shows active requests by default. The homepage and the explicitly selected evaluation view distinguish fictional, read-only records from active requests.

## Stack

Next.js App Router, React, JavaScript and JSX, Better Auth with the MongoDB adapter, Zod, Tailwind CSS, DaisyUI, Font Awesome, AOS, and GSAP. The client uses the separate Express API for donation requests, search, staff operations, ImgBB uploads, Stripe, and Gemini.

## Local setup

Use Node.js 24 and npm. Install and start the [Express API](https://github.com/ahmed-shahriar04/lifeflow-server) separately on port 5000. Copy `.env.example` to `.env.local`, fill in the variables below, then run:

```sh
npm ci
npm run dev
```

Open [LifeFlow locally](http://localhost:3000). Run `npm test`, `npm run lint`, and `npm run build` before submitting changes.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Express origin. Use `http://localhost:5000` locally and `https://lifeflow-server-eta.vercel.app` in production. |
| `BETTER_AUTH_URL` | Frontend origin. Use `http://localhost:3000` locally and `https://lifeflowbd.vercel.app` in production. |
| `BETTER_AUTH_SECRET` | A stable server-side secret of at least 32 characters. |
| `MONGODB_URI` | Server-side MongoDB connection string. |
| `MONGODB_DB_NAME` | Use `lifeflow` and the same database name configured in Express. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth credentials. Leave blank when Google sign-in is disabled. |
| `LIFEFLOW_CONTACT_PHONE` | Authorized public contact number. A masked placeholder appears while it is unset. |

## Vercel

Use the Next.js preset, Node.js 24.x, and the root of this repository. Set Production variables with the HTTPS origins above and redeploy after changing `NEXT_PUBLIC_API_URL`. Register `https://lifeflowbd.vercel.app/api/auth/callback/google` on the production Google OAuth client. Keep preview environments separate if they need authentication. See the [Vercel environment variable guide](https://vercel.com/docs/environment-variables) and [Google OAuth redirect URI requirements](https://developers.google.com/identity/protocols/oauth2/web-server#authorization-errors-redirect-uri-mismatch).

Use [Admin Login](https://lifeflowbd.vercel.app/admin) or [Volunteer Login](https://lifeflowbd.vercel.app/volunteer) with a provisioned account. Better Auth validates the password against a stored hash, and role authorization checks the account in MongoDB. Share assessment credentials privately.

## Production verification

The public routes, volunteer email sign-in, staff donation and funding views, and Gemini response were checked against production. The Google start request used the production callback URL. Completing Google consent, signing in with the assessment administrator, and submitting a fresh ImgBB upload were not part of this check.

Production funding is configured for Stripe test mode. The verified test history was readable. This check did not execute a new Stripe Checkout payment or verify a new live webhook. See the [API repository](https://github.com/ahmed-shahriar04/lifeflow-server) for payment mode configuration.
