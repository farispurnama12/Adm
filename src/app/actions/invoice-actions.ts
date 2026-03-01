"use server";

import { InvoiceStatus, Prisma, StudentStatus, WhatsAppEvent } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendWhatsApp } from "@/lib/whatsapp/service";
import { newInvoiceTemplate, reminderTemplate, receiptTemplate } from "@/lib/whatsapp/templates";
import { paymentVerificationSchema } from "@/lib/validations/payment";

type Period = { month: number; year: number };

const invoiceNo = (studentNisn: string, month: number, year: number) =>
  `INV-${year}${String(month).padStart(2, "0")}-${studentNisn}`;

export async function autoGenerateMonthlyInvoices(period?: Period) {
  const targetDate = new Date();
  const month = period?.month ?? targetDate.getMonth() + 1;
  const year = period?.year ?? targetDate.getFullYear();

  const recurringCategories = await prisma.billingCategory.findMany({
    where: { isActive: true, isRecurring: true },
  });

  const students = await prisma.student.findMany({
    where: { status: StudentStatus.ACTIVE },
    include: { parent: { include: { user: true } } },
  });

  let generatedCount = 0;

  for (const student of students) {
    for (const category of recurringCategories) {
      const amountDue = Number(category.amount ?? 0);
      if (amountDue <= 0) continue;

      const dueDate = new Date(year, month - 1, category.dueDay);
      const invNo = invoiceNo(student.nisn, month, year);

      const created = await prisma.invoice.upsert({
        where: {
          studentId_billingCategoryId_periodMonth_periodYear: {
            studentId: student.id,
            billingCategoryId: category.id,
            periodMonth: month,
            periodYear: year,
          },
        },
        update: {},
        create: {
          invoiceNo: `${invNo}-${category.code}`,
          studentId: student.id,
          billingCategoryId: category.id,
          periodMonth: month,
          periodYear: year,
          dueDate,
          amountDue,
        },
      });

      if (created.createdAt.getTime() >= Date.now() - 10_000) {
        generatedCount += 1;
        await sendWhatsApp({
          invoiceId: created.id,
          studentId: student.id,
          recipientWa: student.guardianPhone,
          event: WhatsAppEvent.NEW_INVOICE,
          templateKey: "new-invoice-v1",
          messageBody: newInvoiceTemplate({
            parentName: student.parent.user.fullName,
            studentName: student.fullName,
            invoiceNo: created.invoiceNo,
            categoryName: category.name,
            amountDue,
            dueDate,
          }),
        });
      }
    }
  }

  return { month, year, generatedCount };
}

export async function sendHMinusThreeReminders(referenceDate = new Date()) {
  const start = new Date(referenceDate);
  const end = new Date(referenceDate);
  start.setDate(referenceDate.getDate() + 3);
  end.setDate(referenceDate.getDate() + 3);
  end.setHours(23, 59, 59, 999);

  const pendingInvoices = await prisma.invoice.findMany({
    where: {
      status: { in: [InvoiceStatus.UNPAID, InvoiceStatus.PARTIAL] },
      dueDate: { gte: start, lte: end },
    },
    include: {
      student: { include: { parent: { include: { user: true } } } },
    },
  });

  await Promise.all(
    pendingInvoices.map((invoice) =>
      sendWhatsApp({
        invoiceId: invoice.id,
        studentId: invoice.studentId,
        recipientWa: invoice.student.guardianPhone,
        event: WhatsAppEvent.REMINDER_DUE,
        templateKey: "reminder-h3-v1",
        messageBody: reminderTemplate({
          parentName: invoice.student.parent.user.fullName,
          studentName: invoice.student.fullName,
          invoiceNo: invoice.invoiceNo,
          outstanding: Number(invoice.amountDue) - Number(invoice.amountPaid),
          dueDate: invoice.dueDate,
        }),
      }),
    ),
  );

  return { remindersSent: pendingInvoices.length };
}

export async function verifyPayment(input: unknown) {
  const payload = paymentVerificationSchema.parse(input);

  return prisma.$transaction(async (tx) => {
    const transaction = await tx.transaction.findUniqueOrThrow({
      where: { id: payload.transactionId },
      include: {
        invoice: {
          include: {
            student: { include: { parent: { include: { user: true } } } },
          },
        },
      },
    });

    if (transaction.invoiceId !== payload.invoiceId) {
      throw new Error("Invoice transaksi tidak cocok.");
    }

    if (!payload.accepted) {
      const rejected = await tx.transaction.update({
        where: { id: payload.transactionId },
        data: { status: "REJECTED", remarks: payload.remarks },
      });

      await tx.auditLog.create({
        data: {
          actorId: payload.verifierId,
          action: "PAYMENT_REJECTED",
          targetType: "TRANSACTION",
          targetId: rejected.id,
          transactionId: rejected.id,
          metadata: { remarks: payload.remarks },
        },
      });

      return { status: "REJECTED" as const };
    }

    const updatedTx = await tx.transaction.update({
      where: { id: transaction.id },
      data: {
        status: "VERIFIED",
        verifiedById: payload.verifierId,
        verifiedAt: new Date(),
        remarks: payload.remarks,
      },
    });

    const newPaid = new Prisma.Decimal(transaction.invoice.amountPaid).plus(transaction.amount);
    const due = new Prisma.Decimal(transaction.invoice.amountDue);

    const newStatus = newPaid.greaterThanOrEqualTo(due)
      ? InvoiceStatus.PAID
      : newPaid.greaterThan(0)
        ? InvoiceStatus.PARTIAL
        : InvoiceStatus.UNPAID;

    const updatedInvoice = await tx.invoice.update({
      where: { id: transaction.invoiceId },
      data: {
        amountPaid: newPaid,
        status: newStatus,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: payload.verifierId,
        action: "PAYMENT_VERIFIED",
        targetType: "INVOICE",
        targetId: updatedInvoice.id,
        transactionId: updatedTx.id,
        metadata: {
          previousPaid: transaction.invoice.amountPaid,
          newPaid,
          status: newStatus,
        },
      },
    });

    await sendWhatsApp({
      invoiceId: updatedInvoice.id,
      studentId: transaction.invoice.studentId,
      recipientWa: transaction.invoice.student.guardianPhone,
      event: WhatsAppEvent.RECEIPT,
      templateKey: "payment-receipt-v1",
      messageBody: receiptTemplate({
        parentName: transaction.invoice.student.parent.user.fullName,
        studentName: transaction.invoice.student.fullName,
        invoiceNo: transaction.invoice.invoiceNo,
        paidAmount: Number(transaction.amount),
        paidAt: updatedTx.verifiedAt ?? new Date(),
      }),
    });

    return { status: "VERIFIED" as const, invoiceStatus: newStatus };
  });
}
