import { rupiah, voucherTime } from "@/lib/voucher";
import type { LinkVoucher } from "@/lib/voucherApi";
import { VoucherRow, VoucherRows } from "./VoucherRows";
import { VoucherTerms } from "./VoucherTerms";

/** The "used" screen the customer shows the cashier. */
export function VoucherProof({ voucher: v }: { voucher: LinkVoucher }) {
  return (
    <div className="mt-6">
      <p className="inline-block rounded-full bg-emerald-100 px-4 py-1 text-xs tracking-[2px] text-emerald-900 uppercase">
        Voucher Terpakai ✓
      </p>
      <p className="mt-5 font-serif text-5xl font-medium text-espresso">{rupiah(v.amount)}</p>
      <VoucherRows>
        <VoucherRow label="No Voucher">
          <span className="font-mono text-lg tracking-[2px]">{v.code}</span>
        </VoucherRow>
        {v.recipient_name && <VoucherRow label="Nama">{v.recipient_name}</VoucherRow>}
        {v.redeemed_at && <VoucherRow label="Dipakai">{voucherTime(v.redeemed_at)}</VoucherRow>}
      </VoucherRows>
      <div className="mt-6">
        <VoucherTerms />
      </div>
      <p className="mt-6 text-xs font-light text-cocoa-muted">Tunjukkan layar ini ke kasir.</p>
    </div>
  );
}
