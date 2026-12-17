"use client";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
const tip = { contentStyle: { background: "#171d23", border: "1px solid #232b33", borderRadius: 10, fontSize: 12 }, labelStyle: { color: "#e8edf2" }, itemStyle: { color: "#a7f3d0" } };
const ax = { tick: { fill: "#8b98a5", fontSize: 11 }, axisLine: false, tickLine: false } as const;
const COLORS = ["#10b981", "#2dd4bf", "#38bdf8", "#f59e0b", "#94a3b8"];

export function AreaTrend({ data, k1, k2 }: { data: Record<string, unknown>[]; k1: string; k2?: string }) {
  return <ResponsiveContainer width="100%" height={230}><AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
    <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={.35} /><stop offset="100%" stopColor="#10b981" stopOpacity={0} /></linearGradient></defs>
    <CartesianGrid stroke="#232b33" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="label" {...ax} /><YAxis {...ax} allowDecimals={false} /><Tooltip {...tip} />
    <Area type="monotone" dataKey={k1} stroke="#10b981" strokeWidth={2} fill="url(#g1)" name={k1} />
    {k2 && <Area type="monotone" dataKey={k2} stroke="#38bdf8" strokeWidth={2} fill="none" name={k2} />}
  </AreaChart></ResponsiveContainer>;
}
export function Bars({ data, k = "value", color = "#10b981" }: { data: { label: string; value: number }[]; k?: string; color?: string }) {
  return <ResponsiveContainer width="100%" height={230}><BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
    <CartesianGrid stroke="#232b33" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="label" {...ax} interval={0} angle={data.length > 6 ? -28 : 0} textAnchor={data.length > 6 ? "end" : "middle"} height={data.length > 6 ? 44 : 24} /><YAxis {...ax} allowDecimals={false} /><Tooltip {...tip} />
    <Bar dataKey={k} fill={color} radius={[5, 5, 0, 0]} name={k} />
  </BarChart></ResponsiveContainer>;
}
export function Donut({ data }: { data: { label: string; value: number }[] }) {
  const total = data.reduce((n, d) => n + d.value, 0);
  if (!total) return <div className="h-[230px] flex items-center justify-center text-sm text-muted" role="img" aria-label="No data">No data</div>;
  return <ResponsiveContainer width="100%" height={230}><PieChart>
    <Tooltip {...tip} /><Pie data={data} dataKey="value" nameKey="label" innerRadius={58} outerRadius={88} paddingAngle={2} stroke="#12161a">
      {data.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
    </Pie></PieChart></ResponsiveContainer>;
}
export function LineRate({ data }: { data: Record<string, unknown>[] }) {
  return <ResponsiveContainer width="100%" height={230}><LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
    <CartesianGrid stroke="#232b33" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="label" {...ax} /><YAxis {...ax} unit="%" /><Tooltip {...tip} />
    <Line type="monotone" dataKey="rate" stroke="#2dd4bf" strokeWidth={2} dot={{ r: 3 }} name="Response %" />
  </LineChart></ResponsiveContainer>;
}
