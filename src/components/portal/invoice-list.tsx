"use client";

import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

const invoiceSchema = z.object({
  id: z.string(),
  invoiceNo: z.string(),
  studentName: z.string(),
  amountDue: z.number(),
  amountPaid: z.number(),
  dueDate: z.string(),
  status: z.enum(["UNPAID", "PARTIAL", "PAID"]),
});

const responseSchema = z.array(invoiceSchema);

type Invoice = z.infer<typeof invoiceSchema>;

async function fetchInvoices(): Promise<Invoice[]> {
  const res = await fetch("/api/parent/invoices", { cache: "no-store" });
  const data = await res.json();
  return responseSchema.parse(data);
}

export function ParentInvoiceList() {
  const { data, isLoading } = useQuery({
    queryKey: ["parent-invoices"],
    queryFn: fetchInvoices,
  });

  if (isLoading) return <p className="text-sm text-slate-500">Memuat data tagihan...</p>;

  return (
    <div className="space-y-3">
      {data?.map((invoice) => (
        <article key={invoice.id} className="rounded-xl border border-slate-200 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-800">{invoice.studentName}</h3>
              <p className="text-sm text-slate-500">Invoice {invoice.invoiceNo}</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              {invoice.status}
            </span>
          </div>
          <p className="mt-3 text-sm text-slate-600">
            Tagihan: Rp {invoice.amountDue.toLocaleString("id-ID")} | Terbayar: Rp {invoice.amountPaid.toLocaleString("id-ID")}
          </p>
          <button className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            Konfirmasi Pembayaran
          </button>
        </article>
      ))}
    </div>
  );
}
