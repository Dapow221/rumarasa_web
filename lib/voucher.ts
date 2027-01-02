/** 100000 → "Rp100.000" */
export function rupiah(n: number): string {
  return "Rp" + new Intl.NumberFormat("id-ID").format(n);
}


/** `2026-12-31` → `31 Des 2026`, read as a calendar date (no timezone shift). */
export function voucherDay(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

/** API timestamp → `2 Jan 2027, 14.05 WIB` */
export function voucherTime(iso: string): string {
  const time = new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });
  return `${time} WIB`;
}

/** Public page for a voucher link, on whichever site the admin is using. */
export function voucherLinkUrl(token: string): string {
  return `${window.location.origin}/voucher/${token}`;
}

/** WhatsApp message for a member's voucher, worded like the member card message. */
export function memberVoucherMessage(
  member: { name: string; member_no: string | null },
  url: string,
): string {
  return [
    `Halo ${member.name}, berikut voucher Keluarga Rumarasa Anda.`,
    member.member_no && `NO MEMBER : ${member.member_no}`,
    `VOUCHER     : ${url}`,
    "\nTunjukkan voucher ini ke kasir sebelum melakukan pembayaran.",
  ]
    .filter(Boolean)
    .join("\n");
}

/** WhatsApp message carrying a link voucher to someone who isn't a member. */
export function linkVoucherMessage(v: { amount: number; expires_at: string | null }, url: string): string {
  return [
    "Halo, berikut voucher Rumarasa Nusantara untuk Anda.",
    `VOUCHER : ${rupiah(v.amount)}`,
    v.expires_at && `BERLAKU S/D : ${voucherDay(v.expires_at)}`,
    `LINK : ${url}`,
    "\nBuka link ini saat di kasir, isi data Anda, lalu tunjukkan layarnya ke kasir.",
  ]
    .filter(Boolean)
    .join("\n");
}

/** Syarat & ketentuan shown to anyone redeeming a voucher. */
export const VOUCHER_TERMS = [
  "Setiap transaksi hanya dapat menggunakan 1 voucher.",
  "Voucher dapat digunakan untuk minimal transaksi Rp200.000 sebelum pajak dan service.",
  "Voucher tidak dapat diuangkan.",
  "Voucher tidak dapat digunakan selama bulan Ramadhan.",
];
