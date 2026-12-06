import React from "react";
import Link from "next/link";
import { DwtorLogo } from "@/components/ui/DwtorLogo";

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-[#070B14] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="inline-block">
              <DwtorLogo variant="light" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Structured Open, Deep, and Dark Web data pipelines engineered for
              cybersecurity teams, digital risk protection, and enterprise AI systems.
            </p>
            <div className="mt-5 space-y-1 text-sm">
              <p>
                General:{" "}
                <a
                  href="mailto:contact@dwtor.cloud"
                  className="text-cyan-400 hover:text-cyan-300"
                >
                  contact@dwtor.cloud
                </a>
              </p>
              <p>
                Enterprise Sales:{" "}
                <a
                  href="mailto:sales@dwtor.cloud"
                  className="text-cyan-400 hover:text-cyan-300"
                >
                  sales@dwtor.cloud
                </a>
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Open Web APIs
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/docs#open-web-apis" className="hover:text-cyan-400">
                  News API
                </Link>
              </li>
              <li>
                <Link href="/docs#open-web-apis" className="hover:text-cyan-400">
                  Blogs API
                </Link>
              </li>
              <li>
                <Link href="/docs#open-web-apis" className="hover:text-cyan-400">
                  Forums API
                </Link>
              </li>
              <li>
                <Link href="/contact?interest=Archive+Data" className="hover:text-cyan-400">
                  Web Archive Data
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Dark Web APIs
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/products/dark-web-api" className="hover:text-cyan-400">
                  Dark Web Monitoring
                </Link>
              </li>
              <li>
                <Link href="/products/dark-web-api#breaches" className="hover:text-cyan-400">
                  Breach Monitoring
                </Link>
              </li>
              <li>
                <Link href="/products/dark-web-api#nhi" className="hover:text-cyan-400">
                  Non-Human Identity
                </Link>
              </li>
              <li>
                <Link href="/products/dark-web-api#cookies" className="hover:text-cyan-400">
                  MFA Bypass / Cookies
                </Link>
              </li>
              <li>
                <Link href="/products/dark-web-api#answers" className="hover:text-cyan-400">
                  Dark Web Answers
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Developers &amp; Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/docs" className="hover:text-cyan-400">
                  API Documentation
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-cyan-400">
                  Pricing &amp; Credits
                </Link>
              </li>
              <li>
                <Link href="/dashboard/playground" className="hover:text-cyan-400">
                  API Playground
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-cyan-400">
                  Talk to an Expert
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-cyan-400">
                  Console Sign In
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} DWTor.cloud. All rights reserved.</p>
          <p className="font-mono text-slate-500">
            API Endpoint: https://dwtor.cloud/api/v1/
          </p>
        </div>
      </div>
    </footer>
  );
}
