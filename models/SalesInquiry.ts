import mongoose, { Schema, type Document, type Model } from "mongoose";

export type ProductInterest =
  | "Open Web APIs"
  | "Dark Web APIs"
  | "OEM / High Volume"
  | "Archive Data";

export type InquiryStatus = "new" | "contacted";

export interface ISalesInquiry extends Document {
  fullName: string;
  workEmail: string;
  company: string;
  productInterest: ProductInterest;
  message: string;
  status: InquiryStatus;
  createdAt: Date;
}

const SalesInquirySchema = new Schema<ISalesInquiry>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    workEmail: { type: String, required: true, lowercase: true, trim: true },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    productInterest: {
      type: String,
      enum: ["Open Web APIs", "Dark Web APIs", "OEM / High Volume", "Archive Data"],
      required: true,
    },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ["new", "contacted"],
      default: "new",
      index: true,
    },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  {
    timestamps: false,
  }
);

SalesInquirySchema.index({ status: 1, createdAt: -1 });

export const SalesInquiry: Model<ISalesInquiry> =
  mongoose.models.SalesInquiry ||
  mongoose.model<ISalesInquiry>("SalesInquiry", SalesInquirySchema);
