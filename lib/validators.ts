import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(128, "Password must be at most 128 characters"),
  company: z.string().trim().max(120).optional().default(""),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required").max(128),
});

export const contactInquirySchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  workEmail: z.string().trim().email("Valid work email is required").toLowerCase(),
  company: z.string().trim().min(2, "Company name is required").max(120),
  productInterest: z.enum([
    "Open Web APIs",
    "Dark Web APIs",
    "OEM / High Volume",
    "Archive Data",
  ]),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters about your use case")
    .max(2000),
});

export const domainSchema = z.object({
  domain: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/,
      "Enter a valid domain such as acme-corp.example"
    ),
});

export const openWebQuerySchema = z.object({
  q: z.string().trim().max(200).optional(),
  language: z.string().trim().max(40).toLowerCase().optional(),
  country: z.string().trim().max(10).toUpperCase().optional(),
  from: z
    .string()
    .trim()
    .refine((val) => !Number.isNaN(Date.parse(val)), "Invalid ISO date in 'from'")
    .optional(),
  size: z.coerce.number().int().min(1).max(50).optional().default(10),
  page: z.coerce.number().int().min(1).max(100).optional().default(1),
});

export const darkWebQuerySchema = z.object({
  q: z.string().trim().max(200).optional(),
  network: z.enum(["open", "tor", "i2p", "telegram"]).optional(),
  severity: z.enum(["low", "medium", "high", "critical"]).optional(),
  domain: z.string().trim().max(120).toLowerCase().optional(),
  size: z.coerce.number().int().min(1).max(50).optional().default(10),
  page: z.coerce.number().int().min(1).max(100).optional().default(1),
});

export const domainIntelQuerySchema = z.object({
  q: z.string().trim().max(200).optional(),
  domain: z.string().trim().max(120).toLowerCase().optional(),
  severity: z.enum(["low", "medium", "high", "critical"]).optional(),
  size: z.coerce.number().int().min(1).max(50).optional().default(10),
  page: z.coerce.number().int().min(1).max(100).optional().default(1),
});

export const darkWebAnswersQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(2, "Query parameter 'q' is required (min 2 characters)")
    .max(200),
  network: z.enum(["open", "tor", "i2p", "telegram"]).optional(),
  severity: z.enum(["low", "medium", "high", "critical"]).optional(),
  domain: z.string().trim().max(120).toLowerCase().optional(),
  size: z.coerce.number().int().min(1).max(20).optional().default(5),
});

export const adminUpdateUserSchema = z
  .object({
    status: z.enum(["active", "suspended"]).optional(),
    addCreditsUsd: z.number().min(0.01).max(10000).optional(),
    forceLogout: z.boolean().optional(),
    plan: z.enum(["free", "payg", "enterprise"]).optional(),
  })
  .refine(
    (v) =>
      v.status !== undefined ||
      v.addCreditsUsd !== undefined ||
      v.forceLogout === true ||
      v.plan !== undefined,
    "Provide at least one update field"
  );

export const adminUpdateInquirySchema = z.object({
  id: z.string().trim().min(1),
  status: z.enum(["new", "contacted"]),
});
