import mongoose, { Schema, type Document, type Model } from "mongoose";

export type UserRole = "user" | "admin";
export type UserStatus = "active" | "suspended";
export type UserPlan = "free" | "payg" | "enterprise";

export interface IUser extends Document {
  fullName: string;
  email: string;
  passwordHash: string;
  company: string;
  role: UserRole;
  status: UserStatus;
  plan: UserPlan;
  apiToken: string;
  creditBalanceUsd: number;
  verifiedDomains: string[];
  isLoggedIn: boolean;
  lastLoginAt: Date | null;
  lastLogoutAt: Date | null;
  loginCount: number;
  lastLoginIp: string;
  lastUserAgent: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    company: { type: String, default: "", trim: true, maxlength: 120 },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
      index: true,
    },
    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
      index: true,
    },
    plan: {
      type: String,
      enum: ["free", "payg", "enterprise"],
      default: "free",
      index: true,
    },
    apiToken: { type: String, required: true, unique: true, index: true },
    creditBalanceUsd: { type: Number, default: 5.0, min: 0 },
    verifiedDomains: { type: [String], default: [] },
    isLoggedIn: { type: Boolean, default: false, index: true },
    lastLoginAt: { type: Date, default: null },
    lastLogoutAt: { type: Date, default: null },
    loginCount: { type: Number, default: 0, min: 0 },
    lastLoginIp: { type: String, default: "" },
    lastUserAgent: { type: String, default: "" },
  },
  {
    timestamps: true,
  }
);

UserSchema.index({ createdAt: -1 });
UserSchema.index({ isLoggedIn: 1, role: 1, status: 1 });

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
