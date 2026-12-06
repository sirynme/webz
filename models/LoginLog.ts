import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export type LoginAction = "login" | "logout" | "failed_login";

export interface ILoginLog extends Document {
  userId: Types.ObjectId | null;
  email: string;
  role: "user" | "admin";
  action: LoginAction;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
}

const LoginLogSchema = new Schema<ILoginLog>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    role: { type: String, enum: ["user", "admin"], required: true, default: "user" },
    action: {
      type: String,
      enum: ["login", "logout", "failed_login"],
      required: true,
      index: true,
    },
    ipAddress: { type: String, default: "127.0.0.1" },
    userAgent: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  {
    timestamps: false,
  }
);

LoginLogSchema.index({ userId: 1, createdAt: -1 });
LoginLogSchema.index({ action: 1, createdAt: -1 });

export const LoginLog: Model<ILoginLog> =
  mongoose.models.LoginLog || mongoose.model<ILoginLog>("LoginLog", LoginLogSchema);
