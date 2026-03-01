import { WhatsAppEvent, WhatsAppStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type SendPayload = {
  invoiceId: string;
  studentId: string;
  recipientWa: string;
  event: WhatsAppEvent;
  templateKey: string;
  messageBody: string;
};

function normalizeNumber(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (!/^62\d{9,13}$/.test(digits)) {
    throw new Error("Nomor WhatsApp tidak valid, gunakan format 62xxxxxxxxxx");
  }
  return digits;
}

export async function sendWhatsApp(payload: SendPayload) {
  const phone = normalizeNumber(payload.recipientWa);

  const log = await prisma.whatsAppLog.create({
    data: {
      invoiceId: payload.invoiceId,
      studentId: payload.studentId,
      recipientWa: phone,
      event: payload.event,
      templateKey: payload.templateKey,
      messageBody: payload.messageBody,
      provider: process.env.WA_PROVIDER ?? "fonnte",
      status: WhatsAppStatus.QUEUED,
    },
  });

  try {
    const response = await fetch(process.env.FONNTE_URL ?? "https://api.fonnte.com/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: process.env.FONNTE_TOKEN ?? "",
      },
      body: JSON.stringify({ target: phone, message: payload.messageBody }),
    });

    const data = (await response.json()) as { id?: string; detail?: string };

    await prisma.whatsAppLog.update({
      where: { id: log.id },
      data: {
        status: response.ok ? WhatsAppStatus.SENT : WhatsAppStatus.FAILED,
        providerRef: data.id,
        errorMessage: response.ok ? null : data.detail ?? "Unknown error",
        sentAt: response.ok ? new Date() : null,
      },
    });

    if (!response.ok) throw new Error(data.detail ?? "Gagal mengirim pesan WA");
    return data;
  } catch (error) {
    await prisma.whatsAppLog.update({
      where: { id: log.id },
      data: {
        status: WhatsAppStatus.FAILED,
        errorMessage: error instanceof Error ? error.message : "Unexpected error",
      },
    });
    throw error;
  }
}
