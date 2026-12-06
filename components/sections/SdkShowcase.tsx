"use client";

import React, { useState } from "react";
import { Copy, Check } from "lucide-react";

type LangTab = "curl" | "python" | "node" | "mcp";

const SNIPPETS: Record<LangTab, { label: string; code: string }> = {
  curl: {
    label: "cURL",
    code: `curl -s "https://dwtor.cloud/api/v1/darkweb?domain=acme-corp.example&severity=critical" \\
  -H "Authorization: Bearer dwt_your_api_token"`,
  },
  python: {
    label: "Python",
    code: `import requests

resp = requests.get(
    "https://dwtor.cloud/api/v1/darkweb-answers",
    params={"q": "acme-corp.example"},
    headers={"Authorization": "Bearer dwt_your_api_token"},
    timeout=15,
)
print(resp.json()["answer"]["summary"])`,
  },
  node: {
    label: "Node.js",
    code: `const res = await fetch(
  "https://dwtor.cloud/api/v1/nhi?domain=acme-corp.example",
  { headers: { Authorization: "Bearer dwt_your_api_token" } }
);
const { meta, records } = await res.json();
console.log(meta.creditBalanceUsd, records.length);`,
  },
  mcp: {
    label: "MCP",
    code: `{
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
}`,
  },
};

export function SdkShowcase() {
  const [tab, setTab] = useState<LangTab>("curl");
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard?.writeText(SNIPPETS[tab].code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#0B1120] overflow-hidden shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
        <div role="tablist" aria-label="SDK Language Snippets" className="flex flex-wrap gap-1.5">
          {(Object.keys(SNIPPETS) as LangTab[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                tab === key
                  ? "bg-cyan-500 text-slate-950"
                  : "bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {SNIPPETS[key].label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code snippet"
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-200 hover:border-cyan-500/60"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto p-4 sm:p-6">
        <pre className="font-mono text-xs leading-relaxed text-slate-100 sm:text-sm">
          <code>{SNIPPETS[tab].code}</code>
        </pre>
      </div>
    </div>
  );
}
