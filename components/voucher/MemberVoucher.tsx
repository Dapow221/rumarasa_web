import { rupiah, voucherTime } from "@/lib/voucher";
import type { LinkVoucher } from "@/lib/voucherApi";
import { VoucherRow, VoucherRows } from "./VoucherRows";
import { VoucherTerms } from "./VoucherTerms";
import { VoucherValidity } from "./VoucherValidity";

interface MemberVoucherProps {
  voucher: LinkVoucher;
  owner: NonNullable<LinkVoucher["member"]>;
}

/** A member's own voucher to show the cashier, who marks it used. */
export function MemberVoucher({ voucher: v, owner }: MemberVoucherProps) {
  const used = v.status === "redeemed";
  return (
    <div className="mt-6">
      {used && (
        <p className="mb-5 inline-block rounded-full bg-stone-200 px-4 py-1 text-xs tracking-[2px] text-stone-800 uppercase">
          Sudah Dipakai
        </p>
      )}
      <h1 className={`font-serif text-5xl font-medium text-espresso ${used ? "line-through opacity-50" : ""}`}>
        {rupiah(v.amount)}
      </h1>
      {v.note && <p className="mt-3 text-sm text-cocoa italic">“{v.note}”</p>}
      <VoucherRows>
        <VoucherRow label="No Voucher">
          <span className="font-mono text-lg tracking-[2px]">{v.code}</span>
        </VoucherRow>
        <VoucherRow label="Nama">{owner.name}</VoucherRow>
        {owner.member_no && <VoucherRow label="No Member">{owner.member_no}</VoucherRow>}
        {v.redeemed_at && <VoucherRow label="Dipakai">{voucherTime(v.redeemed_at)}</VoucherRow>}
      </VoucherRows>
      {used ? (
        <p className="mt-6 text-sm font-light text-cocoa">Voucher ini sudah dipakai dan tidak bisa digunakan lagi.</p>
      ) : (
        <>
          <VoucherValidity expiresAt={v.expires_at} />
          <p className="mt-6 text-sm text-cocoa">Tunjukkan voucher ini ke kasir sebelum melakukan pembayaran.</p>
          <div className="mt-6">
            <VoucherTerms />
          </div>
        </>
      )}
    </div>
  );
}
