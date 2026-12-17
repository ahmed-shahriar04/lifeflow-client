# LifeFlow

LifeFlow helps people in Bangladesh find blood donors, publish donation requests, and follow donations from request to completion.

Production frontend and API URLs are pending confirmation after deployment.

- [Client repository](https://github.com/ahmed-shahriar04/lifeflow-client)
- [Express API repository](https://github.com/ahmed-shahriar04/lifeflow-server)

## Features and stack

- Donor registration, Google sign-in, and protected donor, volunteer, and administrator dashboards.
- Donation requests, donor search with PDF export, and donor profile visibility controls.
- Stripe test contributions and funding history, plus an educational Gemini chatbot with a provider-unavailable state.
- Next.js App Router, React, Better Auth with the MongoDB adapter, MongoDB, Zod, Tailwind CSS, DaisyUI, Font Awesome, AOS, and GSAP.

## Local setup

Use Node.js 24 and npm. Start the Express repository separately on port 5000. Copy `.env.example` to `.env.local`, fill in your local values, then run:

```text
npm ci
npm run dev
```

Open [LifeFlow locally](http://localhost:3000). Run `npm test`, `npm run lint`, and `npm run build` to verify changes.

## Environment variables

| Variable | Local example or purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000`. Public Express origin with no trailing slash. |
| `BETTER_AUTH_URL` | `http://localhost:3000`. Canonical frontend origin with no trailing slash. |
| `BETTER_AUTH_SECRET` | Generate a random secret of at least 32 characters and keep it stable for the environment. |
| `MONGODB_URI` | Authorized MongoDB connection string. Keep it server-side. |
| `MONGODB_DB_NAME` | `lifeflow`. Use the same name as Express in each environment. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional until Google sign-in is configured. |
| `LIFEFLOW_CONTACT_PHONE` | Optional public contact number. Leave blank unless you intend to publish it. |

## Vercel

Import the client repository with the Next.js preset, the repository root, and Node.js 24.x. Keep the default build and output settings so Vercel runs server-rendered routes and Better Auth. Set the variables above in Production using the final HTTPS origins. Redeploy the frontend after changing `NEXT_PUBLIC_API_URL`, which is inlined during build. Register `https://<frontend-host>/api/auth/callback/google` in the Google OAuth client.

Use a stable, separately configured frontend and API origin with a separate database and Better Auth secret for any Preview environment that needs sign-in. Keep production secrets scoped to Production. Stripe only accepts test payments and funding shows gross verified contributions before refunds. Live Google, Stripe, and Gemini verification is pending.
