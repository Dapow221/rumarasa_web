/** Label and value pairs on a voucher screen. */
export function VoucherRows({ children }: { children: React.ReactNode }) {
  return <dl className="mt-6 flex flex-col gap-3 border-t border-line pt-5 text-left text-sm">{children}</dl>;
}

export function VoucherRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-xs tracking-[1.5px] text-cocoa uppercase">{label}</dt>
      <dd className="text-right text-espresso">{children}</dd>
    </div>
  );
}
