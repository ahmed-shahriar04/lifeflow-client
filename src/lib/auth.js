import "server-only";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware, getOAuthState, getSessionFromCtx } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { requestedWorkspace } from "./workspace-login";
import { MongoClient } from "mongodb";
import { z } from "zod";
import { hasProfile, isAvatarUrl, profileSchema, registrationSchema, safeReturnTo } from "./auth-input";
import { createAuthConnection } from "./auth-connection";

const origin = z.string().refine((value) => {
  const url = URL.parse(value);
  return Boolean(url && url.origin === value && (url.protocol === "https:" ||
    (url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))));
});

const environment = z.object({
  BETTER_AUTH_URL: origin,
  BETTER_AUTH_SECRET: z.string().min(32),
  MONGODB_URI: z.string().regex(/^mongodb(?:\+srv)?:\/\/[^/?#]+/i).refine((value) => {
    const options = new URLSearchParams(value.split("?")[1]);
    return [...options].every(([key, setting]) =>
      !["tlsinsecure", "tlsallowinvalidcertificates", "tlsallowinvalidhostnames"].includes(key.toLowerCase()) ||
      setting.toLowerCase() === "false");
  }),
  MONGODB_DB_NAME: z.string().regex(/^[A-Za-z0-9_-]{1,63}$/),
  NEXT_PUBLIC_API_URL: origin,
});

export function googleEnabled() {
  return Boolean(process.env.GOOGLE_CLIENT_ID?.trim().endsWith(".apps.googleusercontent.com") &&
    process.env.GOOGLE_CLIENT_SECRET?.trim());
}

async function verifyLocation(profile, apiOrigin) {
  let upazilas;
  try {
    const response = await fetch(apiOrigin + "/api/locations/upazilas?districtId=" + profile.district, {
      signal: AbortSignal.timeout(3_000),
      next: { revalidate: 300 },
    });
    if (response.ok) upazilas = await response.json();
    else if (response.status === 404) upazilas = [];
  } catch {
    // Treat an unreachable location service as a temporary dependency failure.
  }
  if (!Array.isArray(upazilas)) {
    throw new APIError("SERVICE_UNAVAILABLE", { message: "Locations are temporarily unavailable." });
  }
  if (!upazilas.some(({ id, districtId }) => id === profile.upazila && districtId === profile.district)) {
    throw new APIError("BAD_REQUEST", { message: "Select an upazila in the selected district." });
  }
}

const connection = createAuthConnection(async () => {
  const parsed = environment.safeParse(process.env);
  if (!parsed.success) throw new Error("LifeFlow authentication environment is invalid.");
  const config = parsed.data;

  const client = new MongoClient(config.MONGODB_URI, {
    serverSelectionTimeoutMS: 5_000,
    connectTimeoutMS: 5_000,
    maxPoolSize: 10,
  });
  try {
    await client.connect();
    return createAuth(config, client);
  } catch (error) {
    await client.close().catch(() => {});
    throw error;
  }
});

export const { get: getAuth, discardClosed: discardClosedAuth } = connection;

function createAuth(config, client) {
  const db = client.db(config.MONGODB_DB_NAME);
  const mongoOptions = new URLSearchParams(config.MONGODB_URI.split("?")[1]);
  const transaction = /^mongodb\+srv:/i.test(config.MONGODB_URI) || mongoOptions.has("replicaSet");

  const auth = betterAuth({
    appName: "LifeFlow",
    baseURL: config.BETTER_AUTH_URL,
    secret: config.BETTER_AUTH_SECRET,
    trustedOrigins: [config.BETTER_AUTH_URL],
    database: mongodbAdapter(db, { client, transaction }),
    emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 128 },
    advanced: {
      useSecureCookies: config.BETTER_AUTH_URL.startsWith("https:"),
      defaultCookieAttributes: { sameSite: "lax", httpOnly: true },
    },
    account: { encryptOAuthTokens: true, accountLinking: { enabled: false } },
    disabledPaths: [
      "/change-email", "/delete-user", "/link-social", "/unlink-account",
      "/get-access-token", "/refresh-token", "/account-info", "/list-sessions",
    ],
    onAPIError: {
      errorURL: config.BETTER_AUTH_URL + "/login?reason=oauth",
      onError(error) {
        discardClosedAuth(error, auth);
        if (error instanceof APIError && error.statusCode < 500) return;
        const cause = error?.cause ?? error;
        const category = typeof cause?.name === "string" && /^Mongo[A-Za-z]+Error$/.test(cause.name)
          ? cause.name : "UnexpectedError";
        const mongoCode = Number.isInteger(cause?.code) ? cause.code : undefined;
        console.error("[LifeFlow] Authentication service failure", { category, mongoCode });
      },
    },
    logger: { disabled: true },
    socialProviders: googleEnabled() ? {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID.trim(),
        clientSecret: process.env.GOOGLE_CLIENT_SECRET.trim(),
      },
    } : {},
    rateLimit: {
      enabled: true,
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 8 },
        "/sign-up/email": { window: 60, max: 5 },
        "/sign-in/social": { window: 60, max: 8 },
      },
    },
    user: {
      additionalFields: {
        bloodGroup: { type: "string", required: false },
        district: { type: "string", required: false },
        upazila: { type: "string", required: false },
        donorSearchVisible: { type: "boolean", required: false, defaultValue: false },
        demo: { type: "boolean", required: false, input: false },
        role: { type: "string", required: false, input: false, defaultValue: "donor" },
        status: { type: "string", required: false, input: false, defaultValue: "active" },
      },
    },
    databaseHooks: {
      user: { create: { before: async (user) => ({ data: { ...user, role: "donor", status: "active" } }) } },
      session: {
        create: {
          before: async (session, context) => {
            const user = await context?.context.internalAdapter.findUserById(session.userId);
            if (user?.status !== "active") return false;
            const callback = ["/sign-in/email", "/sign-in/social"].includes(context.path) ? context.body?.callbackURL
              : context.path === "/callback/:id" ? (await getOAuthState())?.callbackURL : undefined;
            const role = requestedWorkspace(callback);
            if (role && user.role !== role) {
              throw new APIError("FORBIDDEN", {
                code: user.role === "donor" && role === "volunteer" ? "VOLUNTEER_ACCESS_REQUIRED"
                  : user.role === "volunteer" && role === "donor" ? "USE_VOLUNTEER_LOGIN" : "WORKSPACE_MISMATCH",
                message: "This account does not have access to the selected workspace.",
              });
            }
            return true;
          },
        },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (context) => {
        if (context.path === "/sign-up/email") {
          const parsed = registrationSchema.safeParse(context.body);
          if (!parsed.success) {
            const confirmation = parsed.error.issues.some(({ path }) => path[0] === "confirmPassword");
            throw new APIError("BAD_REQUEST", { message: confirmation ? "Passwords must match." : "Check the registration fields." });
          }
          await verifyLocation(parsed.data, config.NEXT_PUBLIC_API_URL);
          const { name, email, password, image, bloodGroup, district, upazila, callbackURL, rememberMe, donorSearchVisible } = parsed.data;
          return { context: { body: {
            name, email, password, image, bloodGroup, district, upazila,
            callbackURL: safeReturnTo(callbackURL), rememberMe,
            donorSearchVisible: donorSearchVisible === true,
          } } };
        }

        if (context.path === "/update-user" || context.path === "/token") {
          const session = await getSessionFromCtx(context);
          if (!session) throw new APIError("UNAUTHORIZED", { message: "Sign in to continue." });
          if (session.user.status !== "active") {
            throw new APIError("FORBIDDEN", { message: "This account cannot access LifeFlow." });
          }
          if (context.path === "/token") return;
          if (hasProfile(session.user)) {
            throw new APIError("FORBIDDEN", { message: "Use the dashboard to update your profile." });
          }

          const profile = profileSchema.safeParse(context.body);
          if (!profile.success || (!profile.data.image && !isAvatarUrl(session.user.image, true))) {
            throw new APIError("BAD_REQUEST", { message: "Select a blood group, location, and avatar." });
          }
          await verifyLocation(profile.data, config.NEXT_PUBLIC_API_URL);
          const { donorSearchVisible, ...fields } = profile.data;
          return { context: { body: {
            ...fields, donorSearchVisible: session.user.role === "donor" && donorSearchVisible === true,
          } } };
        }
      }),
    },
    plugins: [jwt({
      disableSettingJwtHeader: true,
      jwt: {
        issuer: config.BETTER_AUTH_URL,
        audience: "lifeflow-api",
        expirationTime: "5m",
        definePayload: ({ session }) => ({ sid: session.id }),
      },
      jwks: {
        keyPairConfig: { alg: "EdDSA", crv: "Ed25519" },
        rotationInterval: 60 * 60 * 24 * 30,
        gracePeriod: 60 * 60 * 24,
      },
    })],
  });

  return auth;
}
