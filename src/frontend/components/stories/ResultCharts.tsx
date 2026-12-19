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
  Legend,
} from "recharts";
import type { TimelinePoint } from "@/backend/stories/types";
import { useTheme } from "@/frontend/components/theme/ThemeProvider";
import { formatINR } from "@/frontend/utils";

interface ResultChartsProps {
  timeline: TimelinePoint[];
  optimalTimeline?: TimelinePoint[];
}

export function ResultCharts({ timeline, optimalTimeline }: ResultChartsProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  if (!timeline || timeline.length === 0) return null;

  const gridColor = isDark ? "rgba(240,237,230,0.09)" : "#DFE5E2";
  const tickColor = isDark ? "#8F8A7F" : "#616C67";
  const mineColor = isDark ? "#8FA888" : "#2B4A3C";
  const optColor = isDark ? "#D4B47A" : "#B87B1D";
  const debtColor = isDark ? "#CF6850" : "#C44D36";
  const tooltipBg = isDark ? "#191816" : "#FFFFFF";
  const tooltipBorder = isDark ? "rgba(240,237,230,0.20)" : "#DCE2DF";
  const textColor = isDark ? "#F0EDE6" : "#181D1B";

  const maxLen = Math.max(timeline.length, optimalTimeline?.length ?? 0);
  const merged = Array.from({ length: maxLen }, (_, idx) => {
    const mine = timeline[idx];
    const opt = optimalTimeline?.[idx];
    const netMine = mine
      ? typeof mine.netWorth === "number"
        ? mine.netWorth
        : mine.balance + mine.savings - mine.debt
      : undefined;
    const netOpt = opt
      ? typeof opt.netWorth === "number"
        ? opt.netWorth
        : opt.balance + opt.savings - opt.debt
      : undefined;
    return {
      label: mine?.label ?? opt?.label ?? `Step ${idx}`,
      yourNetWorth: netMine,
      optimalNetWorth: netOpt,
      debt: mine?.debt,
    };
  });

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={merged} margin={{ top: 14, right: 32, left: 8, bottom: 6 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="label"
            interval={0}
            tickMargin={8}
            tick={{ fill: tickColor, fontSize: 11, fontFamily: "monospace" }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
          />
          <YAxis
            width={44}
            tick={{ fill: tickColor, fontSize: 11, fontFamily: "monospace" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(val) => `₹${Math.round(Number(val) / 1000)}k`}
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
            formatter={(value, name) => [formatINR(Number(value ?? 0)), String(name)]}
          />
          <Legend wrapperStyle={{ fontSize: "11px", fontFamily: "monospace", paddingTop: "8px" }} />
          <Line
            type="monotone"
            dataKey="yourNetWorth"
            name="Your Net Worth"
            stroke={mineColor}
            strokeWidth={2.5}
            dot={{ r: 4, fill: mineColor, stroke: tooltipBg, strokeWidth: 1.5 }}
            connectNulls
            isAnimationActive={false}
          />
          {optimalTimeline && optimalTimeline.length > 0 && (
            <Line
              type="monotone"
              dataKey="optimalNetWorth"
              name="Optimal Path"
              stroke={optColor}
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={{ r: 3, fill: optColor }}
              connectNulls
              isAnimationActive={false}
            />
          )}
          <Line
            type="monotone"
            dataKey="debt"
            name="Your Debt"
            stroke={debtColor}
            strokeWidth={1.8}
            strokeDasharray="3 3"
            dot={{ r: 3, fill: debtColor }}
            connectNulls
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
