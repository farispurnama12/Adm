import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json([
    {
      id: "inv_1",
      invoiceNo: "INV-202601-12345-SPP",
      studentName: "Aisyah Rahma",
      amountDue: 500000,
      amountPaid: 250000,
      dueDate: "2026-01-10",
      status: "PARTIAL",
    },
    {
      id: "inv_2",
      invoiceNo: "INV-202601-12345-BUILD",
      studentName: "Aisyah Rahma",
      amountDue: 2000000,
      amountPaid: 2000000,
      dueDate: "2026-01-10",
      status: "PAID",
    },
  ]);
}
