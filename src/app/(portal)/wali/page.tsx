"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ParentInvoiceList } from "@/components/portal/invoice-list";

const queryClient = new QueryClient();

export default function WaliPortalPage() {
  return (
    <QueryClientProvider client={queryClient}>
      <main className="min-h-screen bg-slate-50 p-6">
        <section className="mx-auto max-w-3xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Portal Wali Murid</h1>
          <p className="text-sm text-slate-600">Lihat seluruh tagihan dan konfirmasi pembayaran anak Anda.</p>
          <ParentInvoiceList />
        </section>
      </main>
    </QueryClientProvider>
  );
}
