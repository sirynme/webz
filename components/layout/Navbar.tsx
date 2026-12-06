"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Menu,
  X,
  ShieldAlert,
  Globe,
  KeyRound,
  Cookie,
  Sparkles,
  Newspaper,
  MessageSquare,
  FileText,
  Archive,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { DwtorLogo } from "@/components/ui/DwtorLogo";

export interface NavUser {
  id: string;
  fullName: string;
  email: string;
  role: "user" | "admin";
}

interface NavbarProps {
  initialUser: NavUser | null;
}

const OPEN_WEB_ITEMS = [
  {
    name: "News API",
    desc: "Real-time global news & media articles",
    href: "/docs#open-web-apis",
    icon: Newspaper,
  },
  {
    name: "Blogs API",
    desc: "Structured tech, industry & editorial blogs",
    href: "/docs#open-web-apis",
    icon: FileText,
  },
  {
    name: "Forums API",
    desc: "Public communities & developer discussions",
    href: "/docs#open-web-apis",
    icon: MessageSquare,
  },
  {
    name: "Web Archive Data",
    desc: "Historical datasets for LLM & RAG pipelines",
    href: "/contact?interest=Archive+Data",
    icon: Archive,
  },
];

const DARK_WEB_ITEMS = [
  {
    name: "Dark Web Monitoring API",
    desc: "Tor, I2P & Telegram threat telemetry",
    href: "/products/dark-web-api",
    icon: ShieldAlert,
  },
  {
    name: "Breach Monitoring API",
    desc: "Domain-scoped credential & stealer alerts",
    href: "/products/dark-web-api#breaches",
    icon: Globe,
  },
  {
    name: "Non-Human Identity (NHI)",
    desc: "Leaked API keys, PATs & service tokens",
    href: "/products/dark-web-api#nhi",
    icon: KeyRound,
  },
  {
    name: "MFA Bypass / Cookies",
    desc: "Active session cookies stolen by malware",
    href: "/products/dark-web-api#cookies",
    icon: Cookie,
  },
  {
    name: "Dark Web Answers API",
    desc: "Cited intelligence summaries from darknet feeds",
    href: "/products/dark-web-api#answers",
    icon: Sparkles,
  },
];

export function Navbar({ initialUser }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(initialUser);
  const [productsMenuPath, setProductsMenuPath] = useState<string | null>(null);
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const [mobileProductsExpanded, setMobileProductsExpanded] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const productsOpen = productsMenuPath === pathname;
  const mobileOpen = mobileMenuPath === pathname;

  const setProductsOpen = (val: boolean | ((prev: boolean) => boolean)) => {
    setProductsMenuPath((prevPath) => {
      const prevBool = prevPath === pathname;
      const nextBool = typeof val === "function" ? val(prevBool) : val;
      return nextBool ? pathname : null;
    });
  };

  const setMobileOpen = (val: boolean | ((prev: boolean) => boolean)) => {
    setMobileMenuPath((prevPath) => {
      const prevBool = prevPath === pathname;
      const nextBool = typeof val === "function" ? val(prevBool) : val;
      return nextBool ? pathname : null;
    });
  };

  // Sync auth state client-side on route navigation without triggering 401 console errors
  useEffect(() => {
    let active = true;
    fetch("/api/auth/session", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.user) {
          setUser({
            id: data.user.id,
            fullName: data.user.fullName,
            email: data.user.email,
            role: data.user.role,
          });
        } else {
          setUser(null);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setProductsMenuPath(null);
        setMobileMenuPath(null);
      }
    }
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProductsMenuPath(null);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setUser(null);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#070B14]/95 backdrop-blur-md text-slate-100">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-lg pr-2"
          aria-label="DWTor.cloud Home"
        >
          <DwtorLogo variant="light" />
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex lg:items-center lg:gap-1">
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setProductsOpen((prev) => !prev)}
              aria-expanded={productsOpen}
              aria-haspopup="true"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800/70 hover:text-white"
            >
              Products
              <ChevronDown
                className={`h-4 w-4 transition-transform ${productsOpen ? "rotate-180 text-cyan-400" : ""}`}
                aria-hidden="true"
              />
            </button>

            {productsOpen && (
              <div
                role="menu"
                aria-label="DWTor.cloud Products"
                className="absolute left-0 top-full mt-2 w-[660px] rounded-2xl border border-slate-700/90 bg-[#0B1120] p-5 shadow-2xl shadow-black/60"
              >
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                      Open Web APIs
                    </p>
                    <ul className="space-y-1.5">
                      {OPEN_WEB_ITEMS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <li key={item.name}>
                            <Link
                              href={item.href}
                              onClick={() => setProductsOpen(false)}
                              className="flex items-start gap-3 rounded-xl p-2.5 transition hover:bg-slate-800/75"
                            >
                              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
                              <div>
                                <div className="text-sm font-semibold text-white">{item.name}</div>
                                <div className="text-xs text-slate-400">{item.desc}</div>
                              </div>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div>
                    <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-indigo-400">
                      Dark Web APIs
                    </p>
                    <ul className="space-y-1.5">
                      {DARK_WEB_ITEMS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <li key={item.name}>
                            <Link
                              href={item.href}
                              onClick={() => setProductsOpen(false)}
                              className="flex items-start gap-3 rounded-xl p-2.5 transition hover:bg-slate-800/75"
                            >
                              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" aria-hidden="true" />
                              <div>
                                <div className="text-sm font-semibold text-white">{item.name}</div>
                                <div className="text-xs text-slate-400">{item.desc}</div>
                              </div>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/pricing"
            className={`inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-sm font-medium transition hover:bg-slate-800/70 hover:text-white ${
              pathname === "/pricing" ? "text-cyan-400" : "text-slate-200"
            }`}
          >
            Pricing
          </Link>
          <Link
            href="/docs"
            className={`inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-sm font-medium transition hover:bg-slate-800/70 hover:text-white ${
              pathname === "/docs" ? "text-cyan-400" : "text-slate-200"
            }`}
          >
            Docs
          </Link>
          <Link
            href="/contact"
            className={`inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-sm font-medium transition hover:bg-slate-800/70 hover:text-white ${
              pathname === "/contact" ? "text-cyan-400" : "text-slate-200"
            }`}
          >
            Contact Sales
          </Link>
        </nav>

        {/* Desktop Right CTAs */}
        <div className="hidden lg:flex lg:items-center lg:gap-3">
          {user ? (
            <>
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-indigo-500/50 bg-indigo-500/15 px-3.5 py-2 text-sm font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Admin
                </Link>
              )}
              <Link
                href="/dashboard"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm font-semibold text-slate-100 transition hover:border-cyan-500/60 hover:text-white"
              >
                <LayoutDashboard className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                Console
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center rounded-lg px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800/70 hover:text-white"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[44px] items-center rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-sm transition hover:from-cyan-400 hover:to-indigo-400"
              >
                Start for Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile Drawer Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-100 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-label="Mobile Navigation"
          className="border-t border-slate-800 bg-[#0B1120] px-4 pb-6 pt-4 lg:hidden"
        >
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setMobileProductsExpanded((prev) => !prev)}
              aria-expanded={mobileProductsExpanded}
              className="flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 py-2 text-left text-base font-semibold text-white hover:bg-slate-800/70"
            >
              Products
              <ChevronDown
                className={`h-4 w-4 transition-transform ${mobileProductsExpanded ? "rotate-180 text-cyan-400" : ""}`}
                aria-hidden="true"
              />
            </button>

            {mobileProductsExpanded && (
              <div className="space-y-3 rounded-xl border border-slate-800 bg-[#070B14] p-3">
                <div>
                  <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                    Open Web APIs
                  </p>
                  {OPEN_WEB_ITEMS.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[44px] items-center rounded-lg px-2 text-sm font-medium text-slate-200 hover:bg-slate-800/70 hover:text-white"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
                <div className="border-t border-slate-800 pt-2">
                  <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-indigo-400">
                    Dark Web APIs
                  </p>
                  {DARK_WEB_ITEMS.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[44px] items-center rounded-lg px-2 text-sm font-medium text-slate-200 hover:bg-slate-800/70 hover:text-white"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <Link
              href="/pricing"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-slate-200 hover:bg-slate-800/70"
            >
              Pricing
            </Link>
            <Link
              href="/docs"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-slate-200 hover:bg-slate-800/70"
            >
              Docs
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium text-slate-200 hover:bg-slate-800/70"
            >
              Contact Sales
            </Link>
          </div>

          <div className="mt-5 flex flex-col gap-2.5 border-t border-slate-800 pt-4">
            {user ? (
              <>
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-indigo-500/50 bg-indigo-500/15 px-4 text-sm font-semibold text-indigo-200"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Admin Dashboard
                  </Link>
                )}
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-slate-800 px-4 text-sm font-semibold text-white"
                >
                  <LayoutDashboard className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                  Developer Console
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 text-sm font-medium text-slate-200"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-lg border border-slate-700 px-4 text-sm font-semibold text-slate-100"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 text-sm font-semibold text-slate-950"
                >
                  Start for Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
