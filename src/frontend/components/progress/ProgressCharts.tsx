"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

interface StoryScoreDatum {
  name: string;
  score: number;
}

export function ProgressCharts({ data }: { data: StoryScoreDatum[] }) {
  if (!data || data.length === 0) {
    return null;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E3E0D6" />
          <XAxis
            dataKey="name"
            tick={{ fill: "#747A70", fontSize: 11 }}
            axisLine={{ stroke: "#E3E0D6" }}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: "#747A70", fontSize: 12 }}
            axisLine={{ stroke: "#E3E0D6" }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFEFA",
              borderColor: "#E3E0D6",
              borderRadius: "10px",
              fontSize: "12px",
            }}
          />
          <Bar
            dataKey="score"
            name="Best Score"
            fill="#244B3B"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
