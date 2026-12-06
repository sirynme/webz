import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CodeTabs } from "@/components/docs/CodeTabs";
import { DocsSidebar, type DocNavItem } from "@/components/docs/DocsSidebar";

export const metadata: Metadata = {
  title: "API Documentation — DWTor.cloud REST & MCP Reference",
  description:
    "Complete technical documentation for DWTor.cloud Open Web, Dark Web, Breaches, Non-Human Identity (NHI), Leaked Cookies, Dark Web Answers, and MCP tools.",
};

const NAV_ITEMS: DocNavItem[] = [
  { id: "overview", label: "Overview" },
  { id: "mcps", label: "MCPs & AI Agents" },
  { id: "authentication", label: "Authentication" },
  { id: "query-syntax", label: "Query Syntax" },
  { id: "open-web-apis", label: "Open Web APIs" },
  { id: "dark-web-api", label: "Dark Web API" },
  { id: "breaches-api", label: "Breaches API" },
  { id: "nhi-api", label: "NHI API" },
  { id: "cookies-api", label: "Leaked Cookies API" },
  { id: "darkweb-answers-api", label: "Dark Web Answers API" },
  { id: "rate-limits", label: "Rate Limits & Credits" },
];

export default function DocsPage() {
  return (
    <div className="bg-white">
      {/* Header Banner */}
      <section className="border-b border-slate-800 bg-[#070B14] py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-400">
            DWTor.cloud Developer Docs • v1
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            DWTor.cloud API &amp; MCP Documentation
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
            Base URL:{" "}
            <code className="rounded bg-slate-900 px-2 py-0.5 font-mono text-xs text-cyan-300">
              https://dwtor.cloud/api/v1/
            </code>
            . Authenticate with your <code className="font-mono text-xs">dwt_</code> token and
            query structured Open &amp; Dark Web feeds.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:flex lg:gap-10 lg:px-8 lg:py-14">
        <DocsSidebar items={NAV_ITEMS} />

        <div className="min-w-0 flex-1 space-y-14">
          {/* Overview */}
          <section id="overview" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-slate-950">1. Overview</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              DWTor.cloud exposes normalized REST JSON endpoints for Open Web sources (News,
              Blogs, Forums) and Dark Web intelligence feeds (Tor forums, I2P mirrors,
              Telegram channels, Breaches, Non-Human Identities, MFA-bypass session cookies,
              and cited Dark Web Answers).
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/dashboard/playground"
                className="inline-flex min-h-[42px] items-center rounded-lg bg-slate-950 px-4 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Open Interactive Playground
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-300 px-4 text-xs font-semibold text-slate-900 hover:bg-slate-50"
              >
                Generate Free API Token
              </Link>
            </div>
          </section>

          {/* MCPs */}
          <section id="mcps" className="scroll-mt-24 border-t border-slate-200 pt-10">
            <h2 className="text-2xl font-bold text-slate-950">2. MCPs &amp; AI Agents</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Attach DWTor.cloud directly to autonomous SOC assistants and LLM workflows using
              the Model Context Protocol (MCP) configuration below.
            </p>
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-[#0B1120] p-4">
              <pre className="font-mono text-xs leading-relaxed text-slate-100">
                <code>{`{
  "mcpServers": {
    "dwtor-cloud": {
      "command": "npx",
      "args": ["-y", "@dwtor/mcp-server"],
      "env": {
        "DWTOR_API_TOKEN": "dwt_your_api_token",
        "DWTOR_BASE_URL": "https://dwtor.cloud/api/v1/"
      }
    }
  }
}`}</code>
              </pre>
            </div>
          </section>

          {/* Authentication */}
          <section id="authentication" className="scroll-mt-24 border-t border-slate-200 pt-10">
            <h2 className="text-2xl font-bold text-slate-950">3. Authentication</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Every <code className="font-mono text-xs">/api/v1/*</code> endpoint requires an
              active <code className="font-mono text-xs">dwt_</code> API token passed either as
              an HTTP <code className="font-mono text-xs">Authorization: Bearer dwt_...</code>{" "}
              header (recommended) or via the <code className="font-mono text-xs">?token=</code>{" "}
              query parameter. Missing or invalid tokens return HTTP <code className="font-mono text-xs">401</code>.
            </p>
            <CodeTabs
              label="Authentication Examples"
              curl={`curl -s "https://dwtor.cloud/api/v1/news?q=AI&size=5" \\
  -H "Authorization: Bearer dwt_your_api_token"`}
              javascript={`const res = await fetch("https://dwtor.cloud/api/v1/news?q=AI&size=5", {
  headers: { Authorization: "Bearer dwt_your_api_token" },
});
const data = await res.json();`}
              python={`import requests

res = requests.get(
    "https://dwtor.cloud/api/v1/news",
    params={"q": "AI", "size": 5},
    headers={"Authorization": "Bearer dwt_your_api_token"},
)
print(res.json())`}
            />
          </section>

          {/* Query Syntax */}
          <section id="query-syntax" className="scroll-mt-24 border-t border-slate-200 pt-10">
            <h2 className="text-2xl font-bold text-slate-950">4. Query Syntax &amp; Parameters</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              All query parameters are strictly validated on the server. Invalid values return
              HTTP <code className="font-mono text-xs">422 Unprocessable Entity</code> with zero
              credit deduction.
            </p>
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 font-semibold text-slate-700">
                  <tr>
                    <th className="px-4 py-3">Param</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Applies To</th>
                    <th className="px-4 py-3">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  <tr>
                    <td className="px-4 py-3 font-mono font-semibold">q</td>
                    <td className="px-4 py-3">string</td>
                    <td className="px-4 py-3">All endpoints</td>
                    <td className="min-w-[200px] px-4 py-3 text-slate-600">
                      Keyword or domain search across titles, body text, and extracted entities.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-mono font-semibold">domain</td>
                    <td className="px-4 py-3">string</td>
                    <td className="px-4 py-3">Dark Web, Breaches, NHI, Cookies</td>
                    <td className="min-w-[200px] px-4 py-3 text-slate-600">
                      Filter mentions and leaks targeting a specific corporate domain.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-mono font-semibold">network</td>
                    <td className="px-4 py-3">open | tor | i2p | telegram</td>
                    <td className="px-4 py-3">Dark Web, Answers</td>
                    <td className="min-w-[200px] px-4 py-3 text-slate-600">
                      Restrict telemetry to a specific underground transport network.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-mono font-semibold">severity</td>
                    <td className="px-4 py-3">low | medium | high | critical</td>
                    <td className="px-4 py-3">Dark Web, Breaches, NHI, Cookies</td>
                    <td className="min-w-[200px] px-4 py-3 text-slate-600">
                      Filter alerts by risk severity classification.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-mono font-semibold">size / page</td>
                    <td className="px-4 py-3">integer (1–50)</td>
                    <td className="px-4 py-3">All list endpoints</td>
                    <td className="min-w-[200px] px-4 py-3 text-slate-600">
                      Pagination controls (default size=10, page=1).
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Open Web APIs */}
          <section id="open-web-apis" className="scroll-mt-24 border-t border-slate-200 pt-10">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-950">5. Open Web APIs</h2>
              <span className="rounded-full bg-cyan-50 px-3 py-0.5 font-mono text-xs font-semibold text-cyan-800">
                $0.01 / req
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Query <code className="font-mono text-xs">GET /api/v1/news</code>,{" "}
              <code className="font-mono text-xs">GET /api/v1/blogs</code>, and{" "}
              <code className="font-mono text-xs">GET /api/v1/forums</code> with optional{" "}
              <code className="font-mono text-xs">language</code>,{" "}
              <code className="font-mono text-xs">country</code>, and ISO{" "}
              <code className="font-mono text-xs">from</code> filters.
            </p>
            <CodeTabs
              label="Open Web News API"
              curl={`curl -s "https://dwtor.cloud/api/v1/news?q=NIS2&language=english&country=DE&size=5" \\
  -H "Authorization: Bearer dwt_your_api_token"`}
              javascript={`const res = await fetch(
  "https://dwtor.cloud/api/v1/news?q=NIS2&language=english&country=DE",
  { headers: { Authorization: "Bearer dwt_your_api_token" } }
);
const { records } = await res.json();`}
              python={`import requests

r = requests.get(
    "https://dwtor.cloud/api/v1/blogs",
    params={"q": "RAG", "size": 5},
    headers={"Authorization": "Bearer dwt_your_api_token"},
)
print(r.json()["records"])`}
            />
          </section>

          {/* Dark Web API */}
          <section id="dark-web-api" className="scroll-mt-24 border-t border-slate-200 pt-10">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-950">6. Dark Web Monitoring API</h2>
              <span className="rounded-full bg-indigo-50 px-3 py-0.5 font-mono text-xs font-semibold text-indigo-800">
                $0.05 / req
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              <code className="font-mono text-xs">GET /api/v1/darkweb</code> returns structured
              mentions from Tor onion forums, I2P mirrors, marketplaces, and Telegram channels.
            </p>
            <CodeTabs
              label="Dark Web Monitoring API"
              curl={`curl -s "https://dwtor.cloud/api/v1/darkweb?domain=acme-corp.example&network=tor&severity=critical" \\
  -H "Authorization: Bearer dwt_your_api_token"`}
              javascript={`const res = await fetch(
  "https://dwtor.cloud/api/v1/darkweb?domain=acme-corp.example&severity=critical",
  { headers: { Authorization: "Bearer dwt_your_api_token" } }
);
const data = await res.json();`}
              python={`import requests

r = requests.get(
    "https://dwtor.cloud/api/v1/darkweb",
    params={"domain": "acme-corp.example", "network": "tor"},
    headers={"Authorization": "Bearer dwt_your_api_token"},
)
print(r.json())`}
            />
          </section>

          {/* Breaches API */}
          <section id="breaches-api" className="scroll-mt-24 border-t border-slate-200 pt-10">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-950">7. Data Breaches API</h2>
              <span className="rounded-full bg-indigo-50 px-3 py-0.5 font-mono text-xs font-semibold text-indigo-800">
                $0.05 / req
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              <code className="font-mono text-xs">GET /api/v1/breaches</code> surfaces domain-scoped
              credential exposures and stealer archive compilations.
            </p>
            <CodeTabs
              label="Breaches API"
              curl={`curl -s "https://dwtor.cloud/api/v1/breaches?domain=finbank-demo.example" \\
  -H "Authorization: Bearer dwt_your_api_token"`}
              javascript={`const res = await fetch(
  "https://dwtor.cloud/api/v1/breaches?domain=finbank-demo.example",
  { headers: { Authorization: "Bearer dwt_your_api_token" } }
);`}
              python={`import requests

r = requests.get(
    "https://dwtor.cloud/api/v1/breaches",
    params={"domain": "finbank-demo.example"},
    headers={"Authorization": "Bearer dwt_your_api_token"},
)`}
            />
          </section>

          {/* NHI API */}
          <section id="nhi-api" className="scroll-mt-24 border-t border-slate-200 pt-10">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-950">8. Non-Human Identity (NHI) API</h2>
              <span className="rounded-full bg-indigo-50 px-3 py-0.5 font-mono text-xs font-semibold text-indigo-800">
                $0.05 / req
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              <code className="font-mono text-xs">GET /api/v1/nhi</code> identifies redacted leaked
              AWS keys, GitHub PATs, Slack tokens, and connection strings associated with your
              domains.
            </p>
            <CodeTabs
              label="NHI API"
              curl={`curl -s "https://dwtor.cloud/api/v1/nhi?domain=acme-corp.example" \\
  -H "Authorization: Bearer dwt_your_api_token"`}
              javascript={`const res = await fetch("https://dwtor.cloud/api/v1/nhi?domain=acme-corp.example", {
  headers: { Authorization: "Bearer dwt_your_api_token" },
});`}
              python={`import requests

r = requests.get(
    "https://dwtor.cloud/api/v1/nhi",
    params={"domain": "acme-corp.example"},
    headers={"Authorization": "Bearer dwt_your_api_token"},
)`}
            />
          </section>

          {/* Cookies API */}
          <section id="cookies-api" className="scroll-mt-24 border-t border-slate-200 pt-10">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-950">9. Leaked Cookies / MFA Bypass API</h2>
              <span className="rounded-full bg-indigo-50 px-3 py-0.5 font-mono text-xs font-semibold text-indigo-800">
                $0.05 / req
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              <code className="font-mono text-xs">GET /api/v1/cookies</code> alerts on active SSO
              and cloud console session cookies exfiltrated by infostealer malware.
            </p>
            <CodeTabs
              label="Leaked Cookies API"
              curl={`curl -s "https://dwtor.cloud/api/v1/cookies?domain=acme-corp.example" \\
  -H "Authorization: Bearer dwt_your_api_token"`}
              javascript={`const res = await fetch(
  "https://dwtor.cloud/api/v1/cookies?domain=acme-corp.example",
  { headers: { Authorization: "Bearer dwt_your_api_token" } }
);`}
              python={`import requests

r = requests.get(
    "https://dwtor.cloud/api/v1/cookies",
    params={"domain": "acme-corp.example"},
    headers={"Authorization": "Bearer dwt_your_api_token"},
)`}
            />
          </section>

          {/* Dark Web Answers API */}
          <section id="darkweb-answers-api" className="scroll-mt-24 border-t border-slate-200 pt-10">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-950">10. Dark Web Answers API</h2>
              <span className="rounded-full bg-cyan-50 px-3 py-0.5 font-mono text-xs font-semibold text-cyan-800">
                $0.10 / req
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              <code className="font-mono text-xs">GET /api/v1/darkweb-answers?q=...</code>{" "}
              synthesizes matching dark web telemetry into an actionable summary backed by
              verifiable source citations.
            </p>
            <CodeTabs
              label="Dark Web Answers API"
              curl={`curl -s "https://dwtor.cloud/api/v1/darkweb-answers?q=acme-corp.example" \\
  -H "Authorization: Bearer dwt_your_api_token"`}
              javascript={`const res = await fetch(
  "https://dwtor.cloud/api/v1/darkweb-answers?q=acme-corp.example",
  { headers: { Authorization: "Bearer dwt_your_api_token" } }
);
const { answer, citations } = await res.json();`}
              python={`import requests

r = requests.get(
    "https://dwtor.cloud/api/v1/darkweb-answers",
    params={"q": "acme-corp.example"},
    headers={"Authorization": "Bearer dwt_your_api_token"},
)
print(r.json()["answer"]["summary"])`}
            />
          </section>

          {/* Rate Limits & Credits */}
          <section id="rate-limits" className="scroll-mt-24 border-t border-slate-200 pt-10">
            <h2 className="text-2xl font-bold text-slate-950">11. Rate Limits &amp; Credits</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-600 sm:text-base">
              <li>Default sliding-window burst allowance: 120 requests/minute per API token.</li>
              <li>
                Credits are deducted atomically on HTTP <code className="font-mono text-xs">200</code>{" "}
                responses only.
              </li>
              <li>
                When <code className="font-mono text-xs">creditBalanceUsd</code> drops below the
                endpoint cost, requests return HTTP <code className="font-mono text-xs">429</code>{" "}
                until topped up in <Link href="/dashboard" className="text-cyan-700 underline">Console</Link>.
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
