"use client";

const points = [62, 55, 74, 88, 76, 93, 89];

export function PaymentChart() {
  const max = Math.max(...points);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h3 className="text-base font-semibold text-slate-900">Grafik Kepatuhan Pembayaran</h3>
        <p className="text-sm text-slate-500">Persentase wali murid yang membayar per minggu.</p>
      </div>
      <div className="flex h-44 items-end gap-3">
        {points.map((point, index) => (
          <div key={index} className="flex flex-1 flex-col items-center gap-2">
            <div
              className="w-full rounded-t-xl bg-gradient-to-t from-indigo-600 to-sky-400"
              style={{ height: `${(point / max) * 100}%` }}
            />
            <span className="text-xs text-slate-500">W{index + 1}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
