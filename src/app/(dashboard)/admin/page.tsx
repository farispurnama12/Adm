import { Banknote, Clock3, HandCoins } from "lucide-react";
import { PaymentChart } from "@/components/dashboard/payment-chart";
import { StatsCard } from "@/components/dashboard/stats-card";

export default function AdminDashboardPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <section className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard FinSchool</h1>
          <p className="text-slate-600">Monitoring tunggakan, pendapatan, dan tren pembayaran siswa.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <StatsCard
            title="Outstanding (Aging > 30 hari)"
            value="Rp 84.500.000"
            subtitle="42 invoice menunggak"
            icon={<Clock3 size={18} />}
          />
          <StatsCard
            title="Pendapatan Bulan Berjalan"
            value="Rp 162.000.000"
            subtitle="Naik 12% dari bulan lalu"
            icon={<Banknote size={18} />}
          />
          <StatsCard
            title="Tagihan Lunas"
            value="83.4%"
            subtitle="1.254 dari 1.503 invoice"
            icon={<HandCoins size={18} />}
          />
        </div>

        <PaymentChart />
      </section>
    </main>
  );
}
