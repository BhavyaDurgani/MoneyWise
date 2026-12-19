"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { useTheme } from "@/frontend/components/theme/ThemeProvider";

interface StoryScoreDatum {
  name: string;
  score: number;
}

export function ProgressCharts({ data }: { data: StoryScoreDatum[] }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  if (!data || data.length === 0) return null;

  const gridColor = isDark ? "rgba(240,237,230,0.09)" : "#DFE5E2";
  const tickColor = isDark ? "#8F8A7F" : "#616C67";
  const barColor = isDark ? "#8FA888" : "#2B4A3C";
  const targetColor = isDark ? "#D4B47A" : "#B87B1D";
  const tooltipBg = isDark ? "#191816" : "#FFFFFF";
  const tooltipBorder = isDark ? "rgba(240,237,230,0.20)" : "#DCE2DF";

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: tickColor, fontSize: 11, fontFamily: "monospace" }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: tickColor, fontSize: 11, fontFamily: "monospace" }}
            axisLine={false}
            tickLine={false}
          />
          <ReferenceLine y={80} stroke={targetColor} strokeDasharray="4 4" />
          <Tooltip
            contentStyle={{
              backgroundColor: tooltipBg,
              border: `1px solid ${tooltipBorder}`,
              borderRadius: "10px",
              fontSize: "11px",
              fontFamily: "monospace",
            }}
          />
          <Bar dataKey="score" name="Best Score" fill={barColor} radius={[8, 8, 2, 2]} maxBarSize={52} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
