# FinSchool Payment & WhatsApp Gateway

Implementasi blueprint sistem pembayaran SPP sekolah berbasis Next.js 15 + Prisma PostgreSQL.

## Fitur Inti
- Multi-role user: Admin (TU), Bendahara, Wali Murid.
- Master biaya fleksibel (tetap/dinamis), invoice bulanan otomatis, verifikasi pembayaran.
- Notifikasi WhatsApp otomatis: tagihan baru, reminder H-3, kuitansi digital.
- Audit log dan transaksi database untuk menjaga integritas data keuangan.

## Scheduler Rekomendasi
Gunakan cron (Vercel Cron, BullMQ, atau external scheduler) untuk memanggil:
- `autoGenerateMonthlyInvoices()` setiap tanggal 1.
- `sendHMinusThreeReminders()` harian.

## Dokumen
- Struktur folder: `docs/PROJECT_STRUCTURE.md`
- Skema database: `prisma/schema.prisma`
- Logic bisnis: `src/app/actions/invoice-actions.ts`
