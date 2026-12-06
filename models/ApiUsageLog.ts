import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IApiUsageLog extends Document {
  userId: Types.ObjectId;
  apiToken: string;
  endpoint: string;
  query: string;
  costUsd: number;
  statusCode: number;
  responseTimeMs: number;
  createdAt: Date;
}

const ApiUsageLogSchema = new Schema<IApiUsageLog>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    apiToken: { type: String, required: true, index: true },
    endpoint: { type: String, required: true, index: true },
    query: { type: String, default: "" },
    costUsd: { type: Number, required: true, default: 0, min: 0 },
    statusCode: { type: Number, required: true, index: true },
    responseTimeMs: { type: Number, required: true, default: 0, min: 0 },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  {
    timestamps: false,
  }
);

ApiUsageLogSchema.index({ userId: 1, createdAt: -1 });
ApiUsageLogSchema.index({ statusCode: 1, createdAt: -1 });

export const ApiUsageLog: Model<IApiUsageLog> =
  mongoose.models.ApiUsageLog ||
  mongoose.model<IApiUsageLog>("ApiUsageLog", ApiUsageLogSchema);
