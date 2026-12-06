"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

export interface AdminChartPoint {
  date: string;
  label: string;
  logins: number;
  failedLogins: number;
  apiCalls: number;
  revenueUsd: number;
}

export function AdminTrafficChart({ data }: { data: AdminChartPoint[] }) {
  return (
    <div className="h-72 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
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
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Bar dataKey="logins" name="Successful Logins" fill="#0891B2" radius={[4, 4, 0, 0]} isAnimationActive={false} />
          <Bar dataKey="apiCalls" name="API Requests" fill="#6366F1" radius={[4, 4, 0, 0]} isAnimationActive={false} />
          <Bar dataKey="failedLogins" name="Failed Logins" fill="#F43F5E" radius={[4, 4, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
