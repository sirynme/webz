"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export interface UsageDayPoint {
  date: string;
  label: string;
  calls: number;
  spendUsd: number;
}

export function UsageChart({ data }: { data: UsageDayPoint[] }) {
  return (
    <div className="h-64 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="dwtorCallsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#475569" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#475569" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0B1120",
              borderColor: "#334155",
              borderRadius: "0.75rem",
              color: "#F8FAFC",
              fontSize: "12px",
            }}
          />
          <Area
            type="monotone"
            dataKey="calls"
            name="API Calls"
            stroke="#0891B2"
            strokeWidth={2}
            fill="url(#dwtorCallsGrad)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
