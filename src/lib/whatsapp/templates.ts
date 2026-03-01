const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
});

export function newInvoiceTemplate(params: {
  parentName: string;
  studentName: string;
  invoiceNo: string;
  categoryName: string;
  amountDue: number;
  dueDate: Date;
}) {
  return `Yth. Bapak/Ibu ${params.parentName},\n\nTagihan ${params.categoryName} ananda ${params.studentName} telah diterbitkan.\nNo Invoice: ${params.invoiceNo}\nTotal: ${rupiah.format(params.amountDue)}\nJatuh tempo: ${params.dueDate.toLocaleDateString("id-ID")}\n\nSilakan lakukan pembayaran tepat waktu. Terima kasih.`;
}

export function reminderTemplate(params: {
  parentName: string;
  studentName: string;
  invoiceNo: string;
  outstanding: number;
  dueDate: Date;
}) {
  return `Pengingat FinSchool\n\nYth. Bapak/Ibu ${params.parentName}, tagihan ${params.studentName} (Invoice ${params.invoiceNo}) tersisa ${rupiah.format(
    params.outstanding,
  )} dan jatuh tempo pada ${params.dueDate.toLocaleDateString("id-ID")} (H-3).\nMohon segera dilakukan pembayaran.`;
}

export function receiptTemplate(params: {
  parentName: string;
  studentName: string;
  invoiceNo: string;
  paidAmount: number;
  paidAt: Date;
}) {
  return `✅ Pembayaran Terkonfirmasi\n\nYth. Bapak/Ibu ${params.parentName}, pembayaran ${params.studentName} untuk Invoice ${params.invoiceNo} sebesar ${rupiah.format(
    params.paidAmount,
  )} telah kami terima pada ${params.paidAt.toLocaleString("id-ID")}.\n\nKuitansi digital dapat diunduh di portal wali murid.`;
}
