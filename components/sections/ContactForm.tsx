"use client";

import React, { useState } from "react";
import { CheckCircle2, Send, AlertCircle } from "lucide-react";

const INTEREST_OPTIONS = [
  "Dark Web APIs",
  "Open Web APIs",
  "OEM / High Volume",
  "Archive Data",
] as const;

type ProductInterest = (typeof INTEREST_OPTIONS)[number];

interface ContactFormProps {
  initialInterest?: string;
}

export function ContactForm({ initialInterest }: ContactFormProps) {
  const defaultInterest: ProductInterest = INTEREST_OPTIONS.includes(
    initialInterest as ProductInterest
  )
    ? (initialInterest as ProductInterest)
    : "Dark Web APIs";

  const [fullName, setFullName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [company, setCompany] = useState("");
  const [productInterest, setProductInterest] =
    useState<ProductInterest>(defaultInterest);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          workEmail,
          company,
          productInterest,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.message || "Unable to submit inquiry. Please verify your inputs.");
        setSubmitting(false);
        return;
      }

      setSubmittedId(data.inquiry?.id || "submitted");
      setFullName("");
      setWorkEmail("");
      setCompany("");
      setMessage("");
    } catch {
      setError("Network error while submitting your inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedId) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" aria-hidden="true" />
          <div>
            <h2 className="text-xl font-bold text-slate-950">Inquiry Received</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              Thank you for contacting DWTor.cloud Enterprise Sales. A threat data
              solutions architect will reply shortly from{" "}
              <span className="font-semibold">sales@dwtor.cloud</span>.
            </p>
            <p className="mt-2 font-mono text-xs text-slate-600">
              Reference ID: {submittedId}
            </p>
            <button
              type="button"
              onClick={() => setSubmittedId(null)}
              className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Submit Another Inquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      noValidate
    >
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-fullName" className="block text-sm font-semibold text-slate-900">
            Full Name
          </label>
          <input
            id="contact-fullName"
            name="fullName"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Alex Morgan"
            className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="contact-workEmail" className="block text-sm font-semibold text-slate-900">
            Work Email
          </label>
          <input
            id="contact-workEmail"
            name="workEmail"
            type="email"
            required
            value={workEmail}
            onChange={(e) => setWorkEmail(e.target.value)}
            placeholder="alex@company.example"
            className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-company" className="block text-sm font-semibold text-slate-900">
            Company
          </label>
          <input
            id="contact-company"
            name="company"
            type="text"
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Acme Corp Security"
            className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="contact-interest" className="block text-sm font-semibold text-slate-900">
            Product Interest
          </label>
          <select
            id="contact-interest"
            name="productInterest"
            value={productInterest}
            onChange={(e) => setProductInterest(e.target.value as ProductInterest)}
            className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-cyan-600 focus:outline-none"
          >
            {INTEREST_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-sm font-semibold text-slate-900">
          Use Case &amp; Volume Requirements
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about the Open Web or Dark Web APIs, domains, or monthly volume you need..."
          className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-600 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 px-6 text-sm font-semibold text-slate-950 transition hover:from-cyan-400 hover:to-indigo-400 disabled:opacity-60 sm:w-auto"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        {submitting ? "Submitting Inquiry..." : "Submit Enterprise Inquiry"}
      </button>
    </form>
  );
}
