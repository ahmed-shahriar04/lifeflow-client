<div align="center">
  <img src="assets/lifeflow-banner.gif" alt="LifeFlow — Every Drop, A New Hope. Animated blood drop and heartbeat" width="100%" />

  # LifeFlow

  **Every Drop, A New Hope.**

  A blood donation platform connecting communities across Bangladesh.

  [![Live website](https://img.shields.io/badge/Explore-LifeFlow-D92519?style=for-the-badge)](https://lifeflowbd.vercel.app/)
  [![Next.js](https://img.shields.io/badge/Next.js-App_Router-171717?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
  [![MongoDB](https://img.shields.io/badge/MongoDB-Database-168344?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
  [![Vercel](https://img.shields.io/badge/Vercel-Deployment-171717?style=for-the-badge&logo=vercel)](https://vercel.com/)

  [Live Demo](https://lifeflowbd.vercel.app/) · [Features](#key-features) · [Workspaces](#role-based-workspaces) · [Setup](#getting-started) · [API Repository](https://github.com/ahmed-shahriar04/lifeflow-server)
</div>

---

## About LifeFlow

Finding a suitable blood donor should be simpler. LifeFlow connects people in Bangladesh with donors and gives requesters, donors, volunteers and administrators a shared platform to follow blood requests from publication to completion. This repository contains the Next.js client and its server-side authentication integration; business operations are handled by a separate Express API.

## Explore the application

| Destination | Link |
| --- | --- |
| Live website | [lifeflowbd.vercel.app](https://lifeflowbd.vercel.app/) |
| Blood donation requests | [Browse requests](https://lifeflowbd.vercel.app/blood-donation-requests) |
| Donor directory | [Find donors](https://lifeflowbd.vercel.app/search) |
| Donor access | [Login](https://lifeflowbd.vercel.app/login) |
| Volunteer access | [Volunteer login](https://lifeflowbd.vercel.app/volunteer) |
| Administrator access | [Admin login](https://lifeflowbd.vercel.app/admin) |
| API readiness | [Health endpoint](https://lifeflow-server-eta.vercel.app/api/health/ready) |
| Source code | [Client](https://github.com/ahmed-shahriar04/lifeflow-client) · [Server](https://github.com/ahmed-shahriar04/lifeflow-server) |

## Key features

| Feature | Experience |
| --- | --- |
| Donor registration | Email/password registration, Google OAuth integration, profile completion, photo uploads and optional donor-directory visibility. |
| Donor search | Filter by blood group, district and upazila; browse paginated results and export them as PDF. Results appear only after submitting the search. |
| Blood requests | Create, view, edit and delete permitted requests; browse pending requests and open authenticated details with **View Details → Donate → Confirm donation**. |
| Donation history | Compatible signed-in donors can accept pending requests from other users and track their assignments separately from requests they created. |
| Volunteer program | Donors can apply to volunteer; administrators review applications and manage user roles. |
| Funding | Stripe Checkout, payment status and verified funding history, with separate live and test history for staff. |
| LifeFlow AI | Gemini-powered general blood donation guidance, with a reminder to consult healthcare professionals for personal advice. |
| User experience | Responsive dashboards, contact form, light/dark themes, AOS and GSAP animations. |

## Role-based workspaces

| Donor | Volunteer | Administrator |
| --- | --- | --- |
| Personal dashboard | Staff overview | Administrative overview |
| My Donation Requests | All donation requests | All donation requests |
| Create and manage own requests | Filter and update permitted statuses | Manage requests and users |
| My Donation History | Funding history | Funding history |
| Apply to volunteer | My Profile | Review volunteer applications |
| My Profile | | My Profile |

New registrations start as donors. Volunteer access is granted through administrative promotion or application approval. Better Auth authenticates credentials against stored password hashes, while server-side authorization checks the account in MongoDB. Assessment credentials are shared privately, never in this repository.

## Donation request lifecycle

```mermaid
flowchart LR
    A[Pending] -->|Donor accepts| B[In Progress]
    B --> C[Done]
    B --> D[Canceled]
```

The public directory lists pending requests. Private details and management actions require authentication and appropriate permissions. Public donor results omit contact details.

> [!NOTE]
> The request directory may display clearly labeled fictional listings when there are no active requests. Evaluation donor accounts can save compatible evaluation assignments from the private request page. These are not genuine emergency requests. ABO/Rh red-cell group matching is informational; a donation centre must confirm clinical suitability.

## Technology stack

| Layer | Technologies and npm packages |
| --- | --- |
| Application | Next.js App Router (`next`), React (`react`, `react-dom`), JavaScript / JSX |
| Authentication | `better-auth`, MongoDB adapter, MongoDB |
| Validation | `zod` |
| Styling | `tailwindcss`, `daisyui`, `next-themes` |
| Icons | Font Awesome |
| Animation | `aos`, `gsap` |
| AI response rendering | `react-markdown`, `remark-gfm` |
| Connected services | Express API, ImgBB, Stripe, Gemini |
| Deployment | Vercel, Node.js 24 |

## Architecture

```mermaid
flowchart TD
    U[Browser] --> N[Next.js Client]
    N --> A[Better Auth]
    N --> E[Express API]
    A --> M[(MongoDB)]
    E --> M
    E --> I[ImgBB]
    E --> S[Stripe]
    E --> G[Gemini]
```

## Getting started

**Prerequisites:** Node.js 24, npm, MongoDB configuration and the separate [Express API](https://github.com/ahmed-shahriar04/lifeflow-server) running on port 5000.

```sh
git clone https://github.com/ahmed-shahriar04/lifeflow-client.git
cd lifeflow-client
npm ci
```

Copy `.env.example` to `.env.local` (PowerShell: `Copy-Item .env.example .env.local`; macOS/Linux: `cp .env.example .env.local`). Configure the variables below, then start the client:

```sh
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Express origin: `http://localhost:5000` locally; `https://lifeflow-server-eta.vercel.app` in production. |
| `BETTER_AUTH_URL` | Frontend origin: `http://localhost:3000` locally; `https://lifeflowbd.vercel.app` in production. |
| `BETTER_AUTH_SECRET` | Stable server-side secret of at least 32 characters. |
| `MONGODB_URI` | Private MongoDB connection string. |
| `MONGODB_DB_NAME` | `lifeflow`; must match the Express configuration. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth credentials; leave blank when Google sign-in is disabled. |
| `LIFEFLOW_CONTACT_PHONE` | Authorized public contact number; a masked placeholder appears when unset. |

Keep secrets in server-side environment variables. Never commit `.env.local`, database credentials or OAuth secrets.

### Development commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start development server |
| `npm test` | Run tests |
| `npm run lint` | Check code quality |
| `npm run build` | Create production build |

## Deployment

Use the Next.js preset, Node.js 24.x and the repository root in Vercel. Set Production environment variables with the HTTPS origins above and redeploy after changing `NEXT_PUBLIC_API_URL`.

Register the production Google OAuth callback:

```text
https://lifeflowbd.vercel.app/api/auth/callback/google
```

Keep authenticated preview environments separate. See the [Vercel environment variable guide](https://vercel.com/docs/environment-variables) and [Google OAuth redirect URI requirements](https://developers.google.com/identity/protocols/oauth2/web-server#authorization-errors-redirect-uri-mismatch).

## Production verification

The following reflects the reported production checks, not a new independent audit.

| Area | Reported status |
| --- | --- |
| Public routes | Checked |
| Volunteer email sign-in | Checked |
| Staff donation and funding views | Checked |
| Gemini response | Checked |
| Google OAuth initiation | Production callback URL checked |
| Google consent and completed callback | Not verified in this check |
| Assessment administrator sign-in | Not verified in this check |
| Fresh ImgBB upload | Not verified in this check |
| Stripe test history | Verified history readable |
| New Stripe Checkout payment and webhook | Not verified in this check |

Production funding is configured for **Stripe test mode**. See the [API repository](https://github.com/ahmed-shahriar04/lifeflow-server) for payment mode configuration.

## Project author

**Shahriar Ahmed Riaz** · [GitHub](https://github.com/ahmed-shahriar04)

<div align="center">
  <sub>LifeFlow — Every Drop, A New Hope.</sub>
</div>
