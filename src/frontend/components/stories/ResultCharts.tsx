"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { formatINR } from "@/frontend/utils";

interface TimelinePoint {
  step: number;
  label: string;
  balance: number;
  savings: number;
  debt: number;
}

export function ResultCharts({ timeline }: { timeline: TimelinePoint[] }) {
  if (!timeline || timeline.length === 0) {
    return null;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={timeline}
          margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E3E0D6" />
          <XAxis
            dataKey="label"
            tick={{ fill: "#747A70", fontSize: 12 }}
            axisLine={{ stroke: "#E3E0D6" }}
          />
          <YAxis
            tick={{ fill: "#747A70", fontSize: 12 }}
            axisLine={{ stroke: "#E3E0D6" }}
            tickFormatter={(val) => `₹${Math.round(Number(val) / 1000)}k`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFEFA",
              borderColor: "#E3E0D6",
              borderRadius: "10px",
              fontSize: "12px",
            }}
            formatter={(value) => formatINR(Number(value ?? 0))}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Area
            type="monotone"
            dataKey="balance"
            name="Liquid Balance"
            stroke="#244B3B"
            fill="#244B3B"
            fillOpacity={0.14}
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="savings"
            name="Total Savings"
            stroke="#91A58C"
            fill="#91A58C"
            fillOpacity={0.2}
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="debt"
            name="Debt"
            stroke="#D9915B"
            fill="#D9915B"
            fillOpacity={0.15}
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
