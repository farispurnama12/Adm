import { ReactNode } from "react";

type StatsCardProps = {
  title: string;
  value: string;
  subtitle: string;
  icon: ReactNode;
};

export function StatsCard({ title, value, subtitle, icon }: StatsCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between text-slate-500">
        <p className="text-sm font-medium">{title}</p>
        <span>{icon}</span>
      </div>
      <h3 className="text-2xl font-semibold text-slate-900">{value}</h3>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}
