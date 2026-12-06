import mongoose, { Schema, type Document, type Model } from "mongoose";

export type IntelFeed =
  | "open_news"
  | "open_blogs"
  | "open_forums"
  | "darkweb"
  | "breaches"
  | "nhi"
  | "cookies";

export type IntelSourceType =
  | "news"
  | "blog"
  | "forum"
  | "tor_forum"
  | "telegram"
  | "marketplace"
  | "stealer_log";

export type IntelNetwork = "open" | "tor" | "i2p" | "telegram";
export type IntelSeverity = "low" | "medium" | "high" | "critical";

export interface IIntelEntities {
  domains: string[];
  emails: string[];
  secretTypes: string[];
  threatActors: string[];
}

export interface IWebIntelRecord extends Document {
  recordId: string;
  feed: IntelFeed;
  title: string;
  text: string;
  url: string;
  domain: string;
  sourceType: IntelSourceType;
  network: IntelNetwork;
  language: string;
  country: string;
  severity: IntelSeverity;
  entities: IIntelEntities;
  publishedAt: Date;
}

const WebIntelRecordSchema = new Schema<IWebIntelRecord>(
  {
    recordId: { type: String, required: true, unique: true, index: true },
    feed: {
      type: String,
      enum: [
        "open_news",
        "open_blogs",
        "open_forums",
        "darkweb",
        "breaches",
        "nhi",
        "cookies",
      ],
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    text: { type: String, required: true },
    url: { type: String, required: true },
    domain: { type: String, required: true, lowercase: true, trim: true, index: true },
    sourceType: {
      type: String,
      enum: [
        "news",
        "blog",
        "forum",
        "tor_forum",
        "telegram",
        "marketplace",
        "stealer_log",
      ],
      required: true,
    },
    network: {
      type: String,
      enum: ["open", "tor", "i2p", "telegram"],
      required: true,
      index: true,
    },
    language: { type: String, default: "english", lowercase: true, index: true },
    country: { type: String, default: "US", uppercase: true, index: true },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
      index: true,
    },
    entities: {
      domains: { type: [String], default: [] },
      emails: { type: [String], default: [] },
      secretTypes: { type: [String], default: [] },
      threatActors: { type: [String], default: [] },
    },
    publishedAt: { type: Date, required: true, index: true },
  },
  {
    timestamps: false,
  }
);

WebIntelRecordSchema.index({ title: "text", text: "text", domain: "text" });
WebIntelRecordSchema.index({ feed: 1, publishedAt: -1 });
WebIntelRecordSchema.index({ feed: 1, network: 1, severity: 1, publishedAt: -1 });
WebIntelRecordSchema.index({ feed: 1, domain: 1, publishedAt: -1 });
WebIntelRecordSchema.index({ feed: 1, language: 1, country: 1, publishedAt: -1 });

export const WebIntelRecord: Model<IWebIntelRecord> =
  mongoose.models.WebIntelRecord ||
  mongoose.model<IWebIntelRecord>("WebIntelRecord", WebIntelRecordSchema);
