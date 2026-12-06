import "dotenv/config";
import dotenv from "dotenv";
import path from "node:path";
import mongoose from "mongoose";
import { hashPassword, generateApiToken } from "../lib/auth";
import { User } from "../models/User";
import { LoginLog } from "../models/LoginLog";
import { WebIntelRecord, type IntelFeed } from "../models/WebIntelRecord";
import { ApiUsageLog } from "../models/ApiUsageLog";
import { SalesInquiry } from "../models/SalesInquiry";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

function daysAgo(days: number, hoursOffset = 0): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  date.setUTCHours(date.getUTCHours() - hoursOffset);
  return date;
}

interface SeedRecordInput {
  recordId: string;
  feed: IntelFeed;
  title: string;
  text: string;
  url: string;
  domain: string;
  sourceType:
    | "news"
    | "blog"
    | "forum"
    | "tor_forum"
    | "telegram"
    | "marketplace"
    | "stealer_log";
  network: "open" | "tor" | "i2p" | "telegram";
  language: string;
  country: string;
  severity: "low" | "medium" | "high" | "critical";
  entities: {
    domains: string[];
    emails: string[];
    secretTypes: string[];
    threatActors: string[];
  };
  publishedAt: Date;
}

function buildSeedRecords(): SeedRecordInput[] {
  const records: SeedRecordInput[] = [];

  const openNewsItems = [
    {
      title: "Global AI Infrastructure Spend Accelerates Across Cloud Data Pipelines",
      text: "Enterprise AI teams are adopting structured real-time web data streams to ground retrieval-augmented generation (RAG) models and reduce hallucination rates across financial and threat intelligence workloads.",
      domain: "techledger.example",
      country: "US",
      language: "english",
      severity: "low" as const,
      actors: [],
    },
    {
      title: "European Regulators Publish Updated NIS2 Cyber Threat Disclosure Rules",
      text: "Critical infrastructure operators must now maintain continuous external attack surface and credential exposure monitoring across open and underground channels under revised NIS2 guidance.",
      domain: "eurosecnews.example",
      country: "DE",
      language: "english",
      severity: "medium" as const,
      actors: [],
    },
    {
      title: "FinTech Alliance Standardizes Automated Brand Impersonation Telemetry",
      text: "Payment processors reported a 34% drop in phishing conversion after integrating real-time open web forum and domain registration feeds into SOC triage pipelines.",
      domain: "fintechwire.example",
      country: "GB",
      language: "english",
      severity: "medium" as const,
      actors: [],
    },
    {
      title: "Cloud Security Vendors Expand Non-Human Identity Discovery Tools",
      text: "Security leaders emphasize that leaked service account tokens, CI/CD secrets, and OAuth refresh keys represent the fastest-growing vector in cloud compromises.",
      domain: "cloudbrief.example",
      country: "US",
      language: "english",
      severity: "high" as const,
      actors: [],
    },
    {
      title: "APAC Telecom Operators Deploy Multilingual News Feeds for Risk Scoring",
      text: "Regional risk intelligence platforms combine Japanese, Korean, and English media monitoring to spot supply-chain disruptions within minutes of publication.",
      domain: "apaccyber.example",
      country: "JP",
      language: "english",
      severity: "low" as const,
      actors: [],
    },
    {
      title: "Semiconductor Supply Chain Sees Surge in Counterfeit Marketplace Listings",
      text: "Open-source commerce monitoring detected coordinated counterfeit component listings targeting industrial IoT manufacturers across European B2B portals.",
      domain: "supplywatch.example",
      country: "NL",
      language: "english",
      severity: "medium" as const,
      actors: [],
    },
    {
      title: "Zero-Trust Adoption Drives Demand for Continuous Session Token Auditing",
      text: "Identity architects warn that hardware MFA alone cannot stop session hijacking when infostealer malware extracts active browser cookies from developer endpoints.",
      domain: "identitypost.example",
      country: "CA",
      language: "english",
      severity: "high" as const,
      actors: [],
    },
    {
      title: "Open-Source LLM Evaluators Turn to Structured Web Archives for Benchmarks",
      text: "Machine learning researchers rely on deduplicated, metadata-rich JSON web archives to build reproducible compliance and multilingual evaluation suites.",
      domain: "aidevjournal.example",
      country: "US",
      language: "english",
      severity: "low" as const,
      actors: [],
    },
    {
      title: "Maritime Logistics Group Hardens Vendor Portals Against Credential Stuffing",
      text: "Following industry-wide credential leak alerts, maritime logistics providers tightened API key rotation and implemented automated breach telemetry webhooks.",
      domain: "maritimerisk.example",
      country: "SG",
      language: "english",
      severity: "medium" as const,
      actors: [],
    },
    {
      title: "CISO Survey: Real-Time Threat Feeds Cut Mean Time to Contain by 48%",
      text: "Annual security operations benchmark highlights unified REST APIs and MCP server integrations as key drivers for faster analyst triage.",
      domain: "secopsweekly.example",
      country: "US",
      language: "english",
      severity: "low" as const,
      actors: [],
    },
  ];

  openNewsItems.forEach((item, idx) => {
    records.push({
      recordId: `dwt-news-${String(idx + 1).padStart(3, "0")}`,
      feed: "open_news",
      title: item.title,
      text: item.text,
      url: `https://${item.domain}/articles/news-${idx + 1}`,
      domain: item.domain,
      sourceType: "news",
      network: "open",
      language: item.language,
      country: item.country,
      severity: item.severity,
      entities: {
        domains: [item.domain, "acme-corp.example"],
        emails: [],
        secretTypes: [],
        threatActors: item.actors,
      },
      publishedAt: daysAgo(idx % 6, idx * 2),
    });
  });

  const openBlogItems = [
    {
      title: "Engineering Low-Latency RAG Pipelines with Structured Web Data",
      text: "A practical architecture guide for streaming normalized JSON articles into vector stores using cursor pagination and deterministic deduplication keys.",
      domain: "eng-patterns.example",
      country: "US",
    },
    {
      title: "Why Non-Human Identities Outnumber Human Employees 20-to-1",
      text: "Modern microservices rely on thousands of API keys, service tokens, and webhook secrets. Monitoring public pastes and dark web channels is essential.",
      domain: "sec-architect.example",
      country: "GB",
    },
    {
      title: "Detecting Infostealer Session Replay Before Account Takeover",
      text: "How SOC analysts correlate cookie expiration timestamps and anomalous ASN transitions to invalidate stolen session tokens automatically.",
      domain: "blueteamnotes.example",
      country: "DE",
    },
    {
      title: "Building Autonomous Threat Triage Agents with MCP and REST APIs",
      text: "Connecting AI copilots directly to DWTor.cloud MCP tools lets analysts query breach mentions, leaked secrets, and dark web citations in one workflow.",
      domain: "agenticsec.example",
      country: "US",
    },
    {
      title: "Comparing Open Web News Feeds vs Traditional RSS Aggregation",
      text: "Structured extraction with entity tagging, language detection, and sentiment signals eliminates brittle scraper maintenance for analytics teams.",
      domain: "dataopsblog.example",
      country: "CA",
    },
    {
      title: "Hardening SaaS Developer Consoles Against Token Leakage",
      text: "Best practices for token prefixing (dwt_), scoped read permissions, automated secret scanning, and per-call usage auditing.",
      domain: "devsecops.example",
      country: "FR",
    },
    {
      title: "Digital Risk Protection Checklist for Series B+ Enterprises",
      text: "From monitoring lookalike domains to tracking employee credentials and leaked GitHub PATs across Telegram channels.",
      domain: "riskplaybook.example",
      country: "US",
    },
    {
      title: "Visualizing 7-Day Threat Telemetry Trends in Next.js Dashboards",
      text: "Designing mobile-first security consoles with responsive charts, accessible tables, and zero-overhead MongoDB aggregation pipelines.",
      domain: "uimetrics.example",
      country: "NL",
    },
  ];

  openBlogItems.forEach((item, idx) => {
    records.push({
      recordId: `dwt-blog-${String(idx + 1).padStart(3, "0")}`,
      feed: "open_blogs",
      title: item.title,
      text: item.text,
      url: `https://${item.domain}/posts/blog-${idx + 1}`,
      domain: item.domain,
      sourceType: "blog",
      network: "open",
      language: "english",
      country: item.country,
      severity: idx % 3 === 0 ? "medium" : "low",
      entities: {
        domains: [item.domain],
        emails: [],
        secretTypes: [],
        threatActors: [],
      },
      publishedAt: daysAgo(idx % 5, idx + 1),
    });
  });

  const openForumItems = [
    {
      title: "Thread: Best Practices for SIEM Enrichment with External Threat APIs",
      text: "Community discussion comparing JSON webhook ingestion latency, false-positive filtering by verified corporate domain, and cost controls.",
      domain: "seccommunity.example",
      country: "US",
    },
    {
      title: "Thread: Rotating Compromised OAuth Refresh Tokens at Scale",
      text: "Operators share automated incident response playbooks triggered when leaked session metadata hits monitoring pipelines.",
      domain: "iam-forum.example",
      country: "GB",
    },
    {
      title: "Thread: Tracking Brand Mentions Across Multilingual Tech Forums",
      text: "Users benchmark language normalization and keyword boolean query syntax for catching early product vulnerability chatter.",
      domain: "threatintel-hub.example",
      country: "DE",
    },
    {
      title: "Thread: Evaluating Pay-As-You-Go Threat Feeds for MSSP Startups",
      text: "Managed security providers discuss starting with $5 sandbox credits before scaling to multi-tenant domain monitoring.",
      domain: "mssp-talk.example",
      country: "CA",
    },
    {
      title: "Thread: Parsing Structured Stealer Log Metadata Safely in Sandbox",
      text: "Analysts outline strict redaction rules so SOC pipelines alert on exposed domains without storing raw credential material.",
      domain: "dfir-exchange.example",
      country: "AU",
    },
    {
      title: "Thread: Integrating DWTor.cloud API into Splunk and Elastic SOAR",
      text: "Sample Python connector snippets using Bearer dwt_ tokens and cursor-based polling for hourly threat digests.",
      domain: "soarbuilders.example",
      country: "US",
    },
    {
      title: "Thread: Identifying Fake Support Portals Targeting Fintech Customers",
      text: "Fraud investigators exchange indicators of compromise and registrar patterns for takedown workflows.",
      domain: "fraudops.example",
      country: "SG",
    },
    {
      title: "Thread: Handling Rate Limits and Credit Alerts in Production Collectors",
      text: "Recommendations for exponential backoff and pre-flight credit balance monitoring in automated threat ingestion workers.",
      domain: "apidev-board.example",
      country: "US",
    },
  ];

  openForumItems.forEach((item, idx) => {
    records.push({
      recordId: `dwt-forum-${String(idx + 1).padStart(3, "0")}`,
      feed: "open_forums",
      title: item.title,
      text: item.text,
      url: `https://${item.domain}/threads/forum-${idx + 1}`,
      domain: item.domain,
      sourceType: "forum",
      network: "open",
      language: "english",
      country: item.country,
      severity: "low",
      entities: {
        domains: [item.domain],
        emails: [],
        secretTypes: [],
        threatActors: [],
      },
      publishedAt: daysAgo(idx % 6, idx + 3),
    });
  });

  const darkwebItems = [
    {
      title: "Underground Forum Listing Claims Initial VPN Access to Acme Corp",
      text: "Threat actor 'void_broker' posted an advertisement claiming valid SSL-VPN credentials for acme-corp.example corporate portal. Synthetic monitoring alert generated for SOC triage.",
      domain: "acme-corp.example",
      sourceType: "tor_forum" as const,
      network: "tor" as const,
      severity: "critical" as const,
      actor: "void_broker",
      url: "http://onionv3mock7721.onion/threads/vpn-access-acme",
    },
    {
      title: "Telegram Channel Shares Combo Pack Referencing FinBank Portal",
      text: "Automated crawler captured a synthetic credential dump announcement mentioning finbank-demo.example employee login endpoints on an invite-only channel.",
      domain: "finbank-demo.example",
      sourceType: "telegram" as const,
      network: "telegram" as const,
      severity: "high" as const,
      actor: "redline_curator",
      url: "https://t.me/mock_intel_channel/4812",
    },
    {
      title: "Closed Marketplace Offers Phishing Kit Targeting CloudPay SSO",
      text: "Actor 'specter_ui' listed a reverse-proxy MFA-bypass phishing template tailored for cloudpay-labs.example enterprise SSO portals.",
      domain: "cloudpay-labs.example",
      sourceType: "marketplace" as const,
      network: "tor" as const,
      severity: "high" as const,
      actor: "specter_ui",
      url: "http://marketmock9912.onion/items/cloudpay-kit",
    },
    {
      title: "I2P Paste Reference to Exposed Staging Endpoints of MedVault",
      text: "Diagnostic reconnaissance notes referencing medvault-health.example staging API subdomains spotted on an I2P paste mirror.",
      domain: "medvault-health.example",
      sourceType: "tor_forum" as const,
      network: "i2p" as const,
      severity: "medium" as const,
      actor: "null_recon",
      url: "http://pastemock.i2p/view/medvault-staging",
    },
    {
      title: "Ransomware Leak Site Pre-Announcement Mentioning Orbital Logistics",
      text: "Synthetic threat feed detected early chatter referencing orbital-logistics.example file server negotiations on an onion leak blog.",
      domain: "orbital-logistics.example",
      sourceType: "tor_forum" as const,
      network: "tor" as const,
      severity: "critical" as const,
      actor: "lockvault_group",
      url: "http://leakmock5541.onion/posts/orbital-logistics",
    },
    {
      title: "Telegram Bot Advertising Automated Brand Impersonation Domains",
      text: "Channel message advertising bulk lookalike domain kits mimicking acme-corp.example and retail-shield.example support portals.",
      domain: "retail-shield.example",
      sourceType: "telegram" as const,
      network: "telegram" as const,
      severity: "high" as const,
      actor: "typosquat_ops",
      url: "https://t.me/mock_brand_abuse/903",
    },
    {
      title: "Underground Exploit Thread Discusses Custom ERP Auth Bypass",
      text: "Discussion among threat actors analyzing misconfigured SSO callback handlers affecting enterprise ERP deployments including acme-corp.example.",
      domain: "acme-corp.example",
      sourceType: "tor_forum" as const,
      network: "tor" as const,
      severity: "high" as const,
      actor: "krypton_dev",
      url: "http://forumexploit881.onion/topic/erp-sso",
    },
    {
      title: "VIP Executive Doxing Alert Flagged on Underground Telegram Group",
      text: "Synthetic executive protection match triggered for leadership profile associated with finbank-demo.example in coordinated social engineering chatter.",
      domain: "finbank-demo.example",
      sourceType: "telegram" as const,
      network: "telegram" as const,
      severity: "critical" as const,
      actor: "dox_syndicate",
      url: "https://t.me/mock_vip_alerts/219",
    },
    {
      title: "Darknet Marketplace Lists Counterfeit Corporate Gift Voucher Batch",
      text: "Fraud marketplace listing referencing retail-shield.example digital gift card redemption endpoints.",
      domain: "retail-shield.example",
      sourceType: "marketplace" as const,
      network: "tor" as const,
      severity: "medium" as const,
      actor: "card_mirror",
      url: "http://bazaarmock314.onion/listing/voucher-batch",
    },
    {
      title: "I2P Forum Requests Initial Access Brokers for Cloud SaaS Tenants",
      text: "Open bounty post seeking compromised developer workstation access tied to cloudpay-labs.example engineering contractors.",
      domain: "cloudpay-labs.example",
      sourceType: "tor_forum" as const,
      network: "i2p" as const,
      severity: "high" as const,
      actor: "broker_east",
      url: "http://i2pforum772.i2p/threads/saas-bounty",
    },
    {
      title: "Underground Malware Feed Releases Updated Stealer Config Builder",
      text: "Telegram release notes detailing new browser profile extraction targeting enterprise SSO dashboards across financial domains.",
      domain: "finbank-demo.example",
      sourceType: "telegram" as const,
      network: "telegram" as const,
      severity: "high" as const,
      actor: "stealer_craft",
      url: "https://t.me/mock_malware_dev/612",
    },
    {
      title: "Closed Forum Shares Redacted Sample of Exposed Vendor Invoice Archive",
      text: "Synthetic archive sample referencing orbital-logistics.example partner billing metadata observed on dark web file host.",
      domain: "orbital-logistics.example",
      sourceType: "marketplace" as const,
      network: "tor" as const,
      severity: "medium" as const,
      actor: "archive_hunter",
      url: "http://filesmock228.onion/dl/vendor-invoices",
    },
  ];

  darkwebItems.forEach((item, idx) => {
    records.push({
      recordId: `dwt-dark-${String(idx + 1).padStart(3, "0")}`,
      feed: "darkweb",
      title: item.title,
      text: item.text,
      url: item.url,
      domain: item.domain,
      sourceType: item.sourceType,
      network: item.network,
      language: "english",
      country: idx % 2 === 0 ? "RU" : "UA",
      severity: item.severity,
      entities: {
        domains: [item.domain],
        emails: [`security-alert@${item.domain}`],
        secretTypes: [],
        threatActors: [item.actor],
      },
      publishedAt: daysAgo(idx % 6, idx * 2),
    });
  });

  const breachItems = [
    {
      title: "Breach Compilation: 1,420 Synthetic Employee Records Matched for acme-corp.example",
      text: "Redacted credential pair exposure detected in third-party SaaS breach archive affecting acme-corp.example corporate email domain.",
      domain: "acme-corp.example",
      email: "j.miller@acme-corp.example",
      severity: "critical" as const,
      network: "tor" as const,
      actor: "combo_archiver",
    },
    {
      title: "Stealer Log Package Contains Portal Logins for finbank-demo.example",
      text: "Infostealer log bundle extracted 38 synthetic branch employee entries referencing sso.finbank-demo.example.",
      domain: "finbank-demo.example",
      email: "ops.lead@finbank-demo.example",
      severity: "critical" as const,
      network: "telegram" as const,
      actor: "lumma_drop",
    },
    {
      title: "Third-Party Contractor Portal Leak Exposes cloudpay-labs.example Accounts",
      text: "External ticketing vendor dump contains hashed passwords and metadata for 14 cloudpay-labs.example engineering users.",
      domain: "cloudpay-labs.example",
      email: "devops@cloudpay-labs.example",
      severity: "high" as const,
      network: "tor" as const,
      actor: "dump_vault",
    },
    {
      title: "Historical Forum Dump Re-Indexed with medvault-health.example Addresses",
      text: "Previously circulated synthetic dataset re-shared on Telegram channel containing clinic admin test accounts.",
      domain: "medvault-health.example",
      email: "clinic.admin@medvault-health.example",
      severity: "medium" as const,
      network: "telegram" as const,
      actor: "repack_bot",
    },
    {
      title: "Partner EDI Gateway Credential Leak for orbital-logistics.example",
      text: "Stealer log metadata reveals exposed partner portal credentials associated with edi.orbital-logistics.example.",
      domain: "orbital-logistics.example",
      email: "dispatch@orbital-logistics.example",
      severity: "high" as const,
      network: "tor" as const,
      actor: "stealer_feed_9",
    },
    {
      title: "Retail Admin Dashboard Credentials Listed in Daily Breach Feed",
      text: "Automated breach parser flagged 9 synthetic store-manager logins matching admin.retail-shield.example.",
      domain: "retail-shield.example",
      email: "store.mgr@retail-shield.example",
      severity: "high" as const,
      network: "telegram" as const,
      actor: "daily_logs_vip",
    },
    {
      title: "Developer Sandbox Portal Breach Notification for acme-corp.example",
      text: "Synthetic breach alert matching staging.acme-corp.example QA accounts in newly indexed SQL dump metadata.",
      domain: "acme-corp.example",
      email: "qa.bot@acme-corp.example",
      severity: "medium" as const,
      network: "i2p" as const,
      actor: "sql_index_01",
    },
    {
      title: "Executive Travel Vendor Breach Impacts finbank-demo.example",
      text: "Synthetic travel booking vendor breach includes corporate card metadata placeholders and finbank-demo.example emails.",
      domain: "finbank-demo.example",
      email: "exec.assist@finbank-demo.example",
      severity: "medium" as const,
      network: "tor" as const,
      actor: "data_broker_x",
    },
  ];

  breachItems.forEach((item, idx) => {
    records.push({
      recordId: `dwt-breach-${String(idx + 1).padStart(3, "0")}`,
      feed: "breaches",
      title: item.title,
      text: item.text,
      url: `http://breachindex${idx + 10}.onion/records/br-${idx + 1}`,
      domain: item.domain,
      sourceType: idx % 2 === 0 ? "stealer_log" : "marketplace",
      network: item.network,
      language: "english",
      country: "US",
      severity: item.severity,
      entities: {
        domains: [item.domain],
        emails: [item.email],
        secretTypes: [],
        threatActors: [item.actor],
      },
      publishedAt: daysAgo(idx % 5, idx * 3),
    });
  });

  const nhiItems = [
    {
      title: "Redacted AWS IAM Access Key Exposed in Stealer Log for acme-corp.example",
      text: "Non-Human Identity alert: mock AWS key AKIA****************DEMO detected alongside acme-corp.example Terraform state snippets in stealer archive.",
      domain: "acme-corp.example",
      secretType: "AWS_ACCESS_KEY",
      severity: "critical" as const,
      network: "telegram" as const,
    },
    {
      title: "Redacted GitHub Fine-Grained PAT Leaked for cloudpay-labs.example",
      text: "NHI monitor flagged synthetic token github_pat_11MOCK**************REDACTED referencing cloudpay-labs.example CI runner configuration.",
      domain: "cloudpay-labs.example",
      secretType: "GITHUB_PAT",
      severity: "critical" as const,
      network: "tor" as const,
    },
    {
      title: "Redacted Stripe Restricted API Key Spotted for retail-shield.example",
      text: "Exposed webhook worker configuration containing rk_live_mock_****************9921 associated with checkout.retail-shield.example.",
      domain: "retail-shield.example",
      secretType: "STRIPE_RESTRICTED_KEY",
      severity: "high" as const,
      network: "telegram" as const,
    },
    {
      title: "Redacted OpenAI Service Key Circulated for acme-corp.example",
      text: "Developer workstation infostealer archive exposed synthetic sk-proj-mock****************771a tied to acme-corp.example internal copilot.",
      domain: "acme-corp.example",
      secretType: "OPENAI_API_KEY",
      severity: "high" as const,
      network: "tor" as const,
    },
    {
      title: "Redacted Slack Bot OAuth Token Found for finbank-demo.example",
      text: "NHI scanner detected xoxb-mock-000000-************-REDACTED linked to finbank-demo.example incident response channel.",
      domain: "finbank-demo.example",
      secretType: "SLACK_BOT_TOKEN",
      severity: "high" as const,
      network: "telegram" as const,
    },
    {
      title: "Redacted GCP Service Account Private Key ID for medvault-health.example",
      text: "Synthetic GCP JSON key metadata referencing svc-ingest@medvault-health.example.iam.gserviceaccount.com observed on paste mirror.",
      domain: "medvault-health.example",
      secretType: "GCP_SERVICE_ACCOUNT",
      severity: "critical" as const,
      network: "i2p" as const,
    },
    {
      title: "Redacted MongoDB Atlas Connection String for orbital-logistics.example",
      text: "Exposed .env snippet containing mongodb+srv://svc_readonly:********@cluster0.orbital-logistics.example/telemetry.",
      domain: "orbital-logistics.example",
      secretType: "MONGODB_URI",
      severity: "critical" as const,
      network: "tor" as const,
    },
    {
      title: "Redacted Twilio Auth Token Detected for cloudpay-labs.example",
      text: "Synthetic SMS OTP service token twilio_auth_mock_********4402 surfaced in underground script bundle.",
      domain: "cloudpay-labs.example",
      secretType: "TWILIO_AUTH_TOKEN",
      severity: "medium" as const,
      network: "telegram" as const,
    },
  ];

  nhiItems.forEach((item, idx) => {
    records.push({
      recordId: `dwt-nhi-${String(idx + 1).padStart(3, "0")}`,
      feed: "nhi",
      title: item.title,
      text: item.text,
      url: `https://t.me/mock_nhi_logs/${1200 + idx}`,
      domain: item.domain,
      sourceType: "stealer_log",
      network: item.network,
      language: "english",
      country: "US",
      severity: item.severity,
      entities: {
        domains: [item.domain],
        emails: [`devops@${item.domain}`],
        secretTypes: [item.secretType],
        threatActors: ["secret_harvester"],
      },
      publishedAt: daysAgo(idx % 5, idx * 2 + 1),
    });
  });

  const cookieItems = [
    {
      title: "Active Okta Session Cookie Extracted for acme-corp.example (MFA Bypass Risk)",
      text: "Stealer log metadata shows synthetic session cookie 'sid=mock_okta_8812****' valid for sso.acme-corp.example from Chrome/131 Windows endpoint.",
      domain: "acme-corp.example",
      severity: "critical" as const,
      network: "telegram" as const,
    },
    {
      title: "Microsoft Entra ID ESTSAUTH Cookie Alert for finbank-demo.example",
      text: "MFA bypass telemetry flagged synthetic ESTSAUTHPERSISTENT token targeting login.finbank-demo.example executive profile.",
      domain: "finbank-demo.example",
      severity: "critical" as const,
      network: "tor" as const,
    },
    {
      title: "AWS Console Session Token Bundle for cloudpay-labs.example",
      text: "Infostealer archive includes synthetic aws-userInfo and console session cookies tied to cloudpay-labs.example production account alias.",
      domain: "cloudpay-labs.example",
      severity: "critical" as const,
      network: "telegram" as const,
    },
    {
      title: "Google Workspace SID/HSID Session Alert for medvault-health.example",
      text: "Synthetic session replay indicator detected for admin.medvault-health.example billing workspace.",
      domain: "medvault-health.example",
      severity: "high" as const,
      network: "tor" as const,
    },
    {
      title: "Shopify / Admin Session Cookie Exposed for retail-shield.example",
      text: "Stealer log package contains redacted _shopify_y and admin session cookies associated with retail-shield.example storefront.",
      domain: "retail-shield.example",
      severity: "high" as const,
      network: "telegram" as const,
    },
    {
      title: "GitHub user_session Cookie Alert for orbital-logistics.example",
      text: "Developer workstation infostealer trace exposed synthetic user_session cookie linked to orbital-logistics.example org repositories.",
      domain: "orbital-logistics.example",
      severity: "high" as const,
      network: "tor" as const,
    },
    {
      title: "Cloudflare Access CF_Authorization JWT Captured for acme-corp.example",
      text: "Synthetic Zero Trust session JWT captured from contractor browser profile for internal.acme-corp.example.",
      domain: "acme-corp.example",
      severity: "high" as const,
      network: "i2p" as const,
    },
    {
      title: "Salesforce sid Session Cookie Exposed for finbank-demo.example",
      text: "CRM session cookie alert matching crm.finbank-demo.example sales operations workstation.",
      domain: "finbank-demo.example",
      severity: "medium" as const,
      network: "telegram" as const,
    },
  ];

  cookieItems.forEach((item, idx) => {
    records.push({
      recordId: `dwt-cookie-${String(idx + 1).padStart(3, "0")}`,
      feed: "cookies",
      title: item.title,
      text: item.text,
      url: `http://stealerhub${idx + 20}.onion/cookies/ck-${idx + 1}`,
      domain: item.domain,
      sourceType: "stealer_log",
      network: item.network,
      language: "english",
      country: "US",
      severity: item.severity,
      entities: {
        domains: [item.domain],
        emails: [`user${idx + 1}@${item.domain}`],
        secretTypes: ["SESSION_COOKIE"],
        threatActors: ["cookie_replay_bot"],
      },
      publishedAt: daysAgo(idx % 4, idx * 2),
    });
  });

  return records;
}

export async function seedDatabase(options?: { closeConnection?: boolean }) {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is required to run seedDatabase");
  }

  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(uri);
  }

  const adminPassHash = await hashPassword("admin@123");
  const demoPassHash = await hashPassword("DemoUser@123");

  const adminUser = await User.findOneAndUpdate(
    { email: "admin@dwtor.cloud" },
    {
      $set: {
        fullName: "DWTor Admin",
        company: "DWTor.cloud",
        role: "admin",
        status: "active",
        plan: "enterprise",
        verifiedDomains: ["dwtor.cloud", "acme-corp.example"],
      },
      $setOnInsert: {
        email: "admin@dwtor.cloud",
        passwordHash: adminPassHash,
        apiToken: "dwt_admin_7f9a4b2c8e1d6f3a9b0c5e2d4f8a1b3c",
        creditBalanceUsd: 1000,
        isLoggedIn: false,
        lastLoginAt: daysAgo(1, 2),
        lastLogoutAt: daysAgo(1, 1),
        loginCount: 14,
        lastLoginIp: "10.0.1.10",
        lastUserAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  const sampleUsersInput = [
    {
      fullName: "Elena Vance",
      email: "elena.vance@acme-corp.example",
      company: "Acme Corp Security",
      plan: "payg" as const,
      status: "active" as const,
      creditBalanceUsd: 42.5,
      verifiedDomains: ["acme-corp.example"],
      isLoggedIn: true,
      lastLoginAt: daysAgo(0, 2),
      lastLogoutAt: daysAgo(1, 6),
      loginCount: 19,
      lastLoginIp: "198.51.100.24",
      apiToken: "dwt_sample_elena_11223344556677889900aabb",
    },
    {
      fullName: "Marcus Chen",
      email: "m.chen@finbank-demo.example",
      company: "FinBank Threat Ops",
      plan: "enterprise" as const,
      status: "active" as const,
      creditBalanceUsd: 480.0,
      verifiedDomains: ["finbank-demo.example", "cloudpay-labs.example"],
      isLoggedIn: true,
      lastLoginAt: daysAgo(0, 5),
      lastLogoutAt: daysAgo(2, 4),
      loginCount: 31,
      lastLoginIp: "203.0.113.45",
      apiToken: "dwt_sample_marcus_22334455667788990011bbcc",
    },
    {
      fullName: "Priya Nair",
      email: "priya@cloudpay-labs.example",
      company: "CloudPay Labs",
      plan: "free" as const,
      status: "active" as const,
      creditBalanceUsd: 4.85,
      verifiedDomains: ["cloudpay-labs.example"],
      isLoggedIn: false,
      lastLoginAt: daysAgo(1, 8),
      lastLogoutAt: daysAgo(1, 7),
      loginCount: 6,
      lastLoginIp: "192.0.2.88",
      apiToken: "dwt_sample_priya_33445566778899001122ccdd",
    },
    {
      fullName: "Jonas Weber",
      email: "j.weber@orbital-logistics.example",
      company: "Orbital Logistics",
      plan: "payg" as const,
      status: "active" as const,
      creditBalanceUsd: 18.2,
      verifiedDomains: ["orbital-logistics.example"],
      isLoggedIn: true,
      lastLoginAt: daysAgo(0, 1),
      lastLogoutAt: daysAgo(3, 2),
      loginCount: 11,
      lastLoginIp: "198.51.100.77",
      apiToken: "dwt_sample_jonas_44556677889900112233ddee",
    },
    {
      fullName: "Sofia Alvarez",
      email: "sofia@retail-shield.example",
      company: "Retail Shield SOC",
      plan: "free" as const,
      status: "suspended" as const,
      creditBalanceUsd: 0.0,
      verifiedDomains: ["retail-shield.example"],
      isLoggedIn: false,
      lastLoginAt: daysAgo(4, 3),
      lastLogoutAt: daysAgo(4, 2),
      loginCount: 3,
      lastLoginIp: "203.0.113.19",
      apiToken: "dwt_sample_sofia_55667788990011223344eeff",
    },
  ];

  const createdSampleUsers = [];
  for (const u of sampleUsersInput) {
    const doc = await User.findOneAndUpdate(
      { email: u.email },
      {
        $setOnInsert: {
          fullName: u.fullName,
          email: u.email,
          passwordHash: demoPassHash,
          company: u.company,
          role: "user",
          status: u.status,
          plan: u.plan,
          apiToken: u.apiToken || generateApiToken(),
          creditBalanceUsd: u.creditBalanceUsd,
          verifiedDomains: u.verifiedDomains,
          isLoggedIn: u.isLoggedIn,
          lastLoginAt: u.lastLoginAt,
          lastLogoutAt: u.lastLogoutAt,
          loginCount: u.loginCount,
          lastLoginIp: u.lastLoginIp,
          lastUserAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36",
        },
      },
      { upsert: true, returnDocument: "after" }
    );
    createdSampleUsers.push(doc);
  }

  // Upsert 60+ WebIntelRecord entries idempotently
  const intelRecords = buildSeedRecords();
  for (const record of intelRecords) {
    await WebIntelRecord.updateOne(
      { recordId: record.recordId },
      { $set: record },
      { upsert: true }
    );
  }

  // Seed LoginLogs only if empty so re-running seed stays idempotent
  const existingLogsCount = await LoginLog.countDocuments();
  if (existingLogsCount === 0) {
    const logEntries = [
      {
        userId: adminUser._id,
        email: adminUser.email,
        role: "admin" as const,
        action: "login" as const,
        ipAddress: "10.0.1.10",
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        createdAt: daysAgo(1, 2),
      },
      {
        userId: adminUser._id,
        email: adminUser.email,
        role: "admin" as const,
        action: "logout" as const,
        ipAddress: "10.0.1.10",
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        createdAt: daysAgo(1, 1),
      },
      ...createdSampleUsers.flatMap((u, idx) => [
        {
          userId: u._id,
          email: u.email,
          role: "user" as const,
          action: "login" as const,
          ipAddress: u.lastLoginIp || "198.51.100.1",
          userAgent: u.lastUserAgent || "Mozilla/5.0",
          createdAt: daysAgo(idx % 6, idx + 1),
        },
        ...(idx % 2 === 0
          ? [
              {
                userId: u._id,
                email: u.email,
                role: "user" as const,
                action: "failed_login" as const,
                ipAddress: "192.0.2.210",
                userAgent: "curl/8.4.0",
                createdAt: daysAgo((idx % 5) + 1, 3),
              },
            ]
          : []),
        ...(!u.isLoggedIn
          ? [
              {
                userId: u._id,
                email: u.email,
                role: "user" as const,
                action: "logout" as const,
                ipAddress: u.lastLoginIp || "198.51.100.1",
                userAgent: u.lastUserAgent || "Mozilla/5.0",
                createdAt: daysAgo(idx % 4, idx),
              },
            ]
          : []),
      ]),
    ];
    await LoginLog.insertMany(logEntries);
  }

  // Seed ApiUsageLogs only if empty
  const existingApiLogs = await ApiUsageLog.countDocuments();
  if (existingApiLogs === 0 && createdSampleUsers.length >= 3) {
    const endpoints = [
      { endpoint: "/api/v1/darkweb", cost: 0.05, query: "domain=acme-corp.example" },
      { endpoint: "/api/v1/news", cost: 0.01, query: "q=AI+infrastructure" },
      { endpoint: "/api/v1/breaches", cost: 0.05, query: "domain=finbank-demo.example" },
      { endpoint: "/api/v1/nhi", cost: 0.05, query: "domain=cloudpay-labs.example" },
      { endpoint: "/api/v1/cookies", cost: 0.05, query: "domain=acme-corp.example" },
      { endpoint: "/api/v1/darkweb-answers", cost: 0.1, query: "q=acme-corp.example" },
    ];
    const usageDocs = [];
    for (let day = 0; day < 7; day++) {
      for (let k = 0; k < 3; k++) {
        const user = createdSampleUsers[(day + k) % createdSampleUsers.length];
        const ep = endpoints[(day + k) % endpoints.length];
        usageDocs.push({
          userId: user._id,
          apiToken: user.apiToken,
          endpoint: ep.endpoint,
          query: ep.query,
          costUsd: ep.cost,
          statusCode: 200,
          responseTimeMs: 28 + ((day * 7 + k * 11) % 65),
          createdAt: daysAgo(day, k * 3),
        });
      }
    }
    await ApiUsageLog.insertMany(usageDocs);
  }

  // Seed SalesInquiry only if empty
  const existingInquiries = await SalesInquiry.countDocuments();
  if (existingInquiries === 0) {
    await SalesInquiry.insertMany([
      {
        fullName: "David Kowalski",
        workEmail: "d.kowalski@nordicbank.example",
        company: "NordicBank Cyber Defense",
        productInterest: "Dark Web APIs",
        message:
          "Looking for high-volume Dark Web Monitoring, NHI, and MFA Bypass Cookie APIs for our 24/7 SOC across 140 subsidiary domains.",
        status: "new",
        createdAt: daysAgo(1, 4),
      },
      {
        fullName: "Hannah Park",
        workEmail: "hannah.park@vectorai.example",
        company: "VectorAI Search",
        productInterest: "OEM / High Volume",
        message:
          "Interested in OEM licensing for structured Open Web News and Archive Data feeds to power enterprise market intelligence RAG pipelines.",
        status: "contacted",
        createdAt: daysAgo(3, 6),
      },
      {
        fullName: "Liam O'Connor",
        workEmail: "liam@sentinel-mssp.example",
        company: "Sentinel MSSP Group",
        productInterest: "Open Web APIs",
        message:
          "Need multi-tenant token billing and webhook streaming for brand monitoring across 50+ mid-market clients.",
        status: "new",
        createdAt: daysAgo(0, 6),
      },
    ]);
  }

  if (options?.closeConnection !== false) {
    await mongoose.disconnect();
  }

  return {
    recordsSeeded: intelRecords.length,
    adminEmail: adminUser.email,
  };
}

const isDirectExecution =
  typeof process !== "undefined" &&
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith("seed.ts");

if (isDirectExecution) {
  seedDatabase({ closeConnection: true })
    .then((res) => {
      console.log(
        `DWTor.cloud database seeded successfully: ${res.recordsSeeded} intel records, admin=${res.adminEmail}`
      );
      process.exit(0);
    })
    .catch((err) => {
      console.error("Failed to seed DWTor.cloud database:", err);
      process.exit(1);
    });
}
