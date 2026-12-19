"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import type { TimelinePoint } from "@/backend/stories/types";
import { useTheme } from "@/frontend/components/theme/ThemeProvider";
import { formatINR } from "@/frontend/utils";

interface LiveTrajectoryChartProps {
  timeline: TimelinePoint[];
}

export function LiveTrajectoryChart({ timeline }: LiveTrajectoryChartProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  if (!timeline || timeline.length === 0) return null;

  const gridColor = isDark ? "rgba(240,237,230,0.09)" : "#DFE5E2";
  const tickColor = isDark ? "#8F8A7F" : "#616C67";
  const netColor = isDark ? "#D4B47A" : "#2B4A3C";
  const debtColor = isDark ? "#CF6850" : "#C44D36";
  const tooltipBg = isDark ? "#191816" : "#FFFFFF";
  const tooltipBorder = isDark ? "rgba(240,237,230,0.20)" : "#DCE2DF";
  const textColor = isDark ? "#F0EDE6" : "#181D1B";

  return (
    <div className="h-44 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={timeline} margin={{ top: 10, right: 28, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="label"
            interval={0}
            tickMargin={6}
            tick={{ fill: tickColor, fontSize: 10, fontFamily: "monospace" }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
          />
          <YAxis
            width={40}
            tick={{ fill: tickColor, fontSize: 10, fontFamily: "monospace" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`}
          />
          <ReferenceLine y={0} stroke={tickColor} strokeOpacity={0.35} />
          <Tooltip
            contentStyle={{
              backgroundColor: tooltipBg,
              border: `1px solid ${tooltipBorder}`,
              borderRadius: "10px",
              color: textColor,
              fontSize: "11px",
              fontFamily: "monospace",
            }}
            formatter={(val, name) => [formatINR(Number(val ?? 0)), String(name)]}
          />
          <Line
            type="monotone"
            dataKey="netWorth"
            name="Net Worth"
            stroke={netColor}
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: netColor, stroke: tooltipBg, strokeWidth: 1.5 }}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="debt"
            name="Debt"
            stroke={debtColor}
            strokeWidth={2}
            strokeDasharray="4 3"
            dot={{ r: 3, fill: debtColor }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
