"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ChartDataPoint } from "@/types";

const tooltipStyle = {
  backgroundColor: "hsl(240 10% 4.5%)",
  border: "1px solid hsl(240 6% 16%)",
  borderRadius: "8px",
  fontSize: "12px",
  color: "hsl(0 0% 98%)",
};

interface ChartCardProps {
  data: ChartDataPoint[];
  type?: "area" | "bar" | "line";
  height?: number;
}

export function RevenueChart({
  data,
  height = 280,
}: ChartCardProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(263 70% 60%)" stopOpacity={0.4} />
            <stop offset="95%" stopColor="hsl(263 70% 60%)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorPrev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(200 90% 60%)" stopOpacity={0.2} />
            <stop offset="95%" stopColor="hsl(200 90% 60%)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 6% 16%)" vertical={false} />
        <XAxis
          dataKey="name"
          stroke="hsl(240 5% 64.9%)"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="hsl(240 5% 64.9%)"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
        />
        <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "hsl(263 70% 60%)", strokeWidth: 1 }} />
        <Area
          type="monotone"
          dataKey="prev"
          stroke="hsl(200 90% 60%)"
          strokeWidth={2}
          fillOpacity={1}
          fill="url(#colorPrev)"
          name="Année précédente"
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke="hsl(263 70% 60%)"
          strokeWidth={2}
          fillOpacity={1}
          fill="url(#colorValue)"
          name="Cette année"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function UserGrowthChart({ data, height = 280 }: ChartCardProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 6% 16%)" vertical={false} />
        <XAxis
          dataKey="name"
          stroke="hsl(240 5% 64.9%)"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="hsl(240 5% 64.9%)"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip contentStyle={tooltipStyle} />
        <Line
          type="monotone"
          dataKey="value"
          stroke="hsl(263 70% 60%)"
          strokeWidth={3}
          dot={{ fill: "hsl(263 70% 60%)", r: 4 }}
          activeDot={{ r: 6 }}
          name="Utilisateurs"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function PlanDistributionChart({
  data,
  height = 280,
}: ChartCardProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={3}
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color as string} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function BarChartCard({ data, height = 280 }: ChartCardProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 6% 16%)" vertical={false} />
        <XAxis
          dataKey="name"
          stroke="hsl(240 5% 64.9%)"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="hsl(240 5% 64.9%)"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "hsl(240 6% 16% / 0.4)" }} />
        <Bar dataKey="value" fill="hsl(263 70% 60%)" radius={[6, 6, 0, 0]} name="Valeur" />
      </BarChart>
    </ResponsiveContainer>
  );
}
