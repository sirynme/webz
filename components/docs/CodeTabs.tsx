"use client";

import React, { useState } from "react";
import { Copy, Check } from "lucide-react";

interface CodeTabsProps {
  curl: string;
  javascript: string;
  python: string;
  label?: string;
}

type Lang = "curl" | "javascript" | "python";

export function CodeTabs({ curl, javascript, python, label = "Code Example" }: CodeTabsProps) {
  const [lang, setLang] = useState<Lang>("curl");
  const [copied, setCopied] = useState(false);

  const snippets: Record<Lang, string> = { curl, javascript, python };

  function handleCopy() {
    navigator.clipboard?.writeText(snippets[lang]).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-slate-800 bg-[#0B1120] text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-3.5 py-2.5">
        <div role="tablist" aria-label={label} className="flex items-center gap-1.5">
          {(["curl", "javascript", "python"] as Lang[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={lang === key}
              onClick={() => setLang(key)}
              className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold transition ${
                lang === key
                  ? "bg-cyan-500 text-slate-950"
                  : "bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {key === "curl" ? "cURL" : key === "javascript" ? "JavaScript" : "Python"}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${lang} snippet`}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-200 hover:border-cyan-500/60"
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

      <div className="overflow-x-auto p-4">
        <pre className="font-mono text-xs leading-relaxed text-slate-100">
          <code>{snippets[lang]}</code>
        </pre>
      </div>
    </div>
  );
}
