import { z } from "zod";

export const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const locationId = z.string().regex(/^[1-9]\d{0,5}$/);

export function isAvatarUrl(value, allowGoogle = false) {
  const url = typeof value === "string" && URL.parse(value);
  return Boolean(url && !url.username && !url.password && (
    url.origin === "https://i.ibb.co" || (allowGoogle && url.origin === "https://lh3.googleusercontent.com")
  ));
}

export const profileSchema = z.strictObject({
  bloodGroup: z.enum(bloodGroups),
  district: locationId,
  upazila: locationId,
  donorSearchVisible: z.boolean().optional(),
  image: z.string().max(512).refine((value) => isAvatarUrl(value)).optional(),
});

export const registrationSchema = profileSchema.extend({
  name: z.string().trim().min(2).max(80),
  email: z.email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(128),
  confirmPassword: z.string().max(128),
  image: z.string().max(512).refine((value) => isAvatarUrl(value)),
  callbackURL: z.string().max(300).optional(),
  rememberMe: z.boolean().optional(),
}).refine(({ password, confirmPassword }) => password === confirmPassword, {
  path: ["confirmPassword"], message: "Passwords must match.",
});

export function safeReturnTo(value) {
  if (typeof value !== "string" || value.length > 300 || !value.startsWith("/") ||
      value.startsWith("//") || value.includes("\\")) return "/dashboard";

  const url = URL.parse(value, "https://lifeflow.invalid");
  const protectedPath = url && (/^\/dashboard(?:\/|$)/.test(url.pathname) ||
    /^\/funding(?:\/(?:success|cancel))?$/.test(url.pathname) || /^\/blood-donation-requests(?:\/[^/]+)?$/.test(url.pathname));
  if (url?.origin !== "https://lifeflow.invalid" || !protectedPath) return "/dashboard";
  return url.pathname + url.search;
}

export function hasProfile(user) {
  return Boolean(user && (user.demo === true || isAvatarUrl(user.image, true)) && bloodGroups.includes(user.bloodGroup) &&
    locationId.safeParse(user.district).success && locationId.safeParse(user.upazila).success);
}
