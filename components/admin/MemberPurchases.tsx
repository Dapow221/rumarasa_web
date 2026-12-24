"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiError } from "@/lib/apiError";
import { useAdmin } from "./AdminProvider";
import { Pager, actionBtn, formatDay, primaryActionBtn, type ListMeta } from "./AdminShell";
import type { Member, MemberTier } from "./MemberCard";

interface Purchase {
  id: number;
  subtotal: number;
  points: number;
  spent_on: string;
  note: string;
}

const tierNames: Record<MemberTier, string> = { silver: "Silver", gold: "Gold", platinum: "Platinum" };
const number = new Intl.NumberFormat("id-ID");
export const rupiah = (n: number) => `Rp${number.format(n)}`;

/** Today as YYYY-MM-DD in Jakarta (en-CA formats dates that way). */
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());

const inputClass = "border border-line bg-cream px-3 py-2 text-sm outline-none focus:border-copper";

/** Purchase entry and history for one member; points and tier are worked out by the API. */
export function MemberPurchases({ member, onChanged }: { member: Member; onChanged: () => Promise<void> }) {
  const { apiFetch, notify, confirm } = useAdmin();
  const [purchases, setPurchases] = useState<Purchase[] | null>(null);
  const [meta, setMeta] = useState<ListMeta | null>(null);
  const [page, setPage] = useState(1);
  const [subtotal, setSubtotal] = useState(0);
  const [spentOn, setSpentOn] = useState(today);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const path = `/api/v1/admin/members/${member.id}/purchases`;

  const load = useCallback(async () => {
    try {
      const res = await apiFetch(`${path}?page=${page}`);
      if (!res.ok) throw new Error();
      const json = (await res.json()) as { data: Purchase[]; meta: ListMeta };
      setPurchases(json.data);
      setMeta(json.meta);
    } catch {
      notify("Gagal memuat riwayat belanja");
    }
  }, [apiFetch, notify, path, page]);

  useEffect(() => {
    void load();
  }, [load]);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const res = await apiFetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subtotal, spent_on: spentOn, note }),
      });
      if (!res.ok) {
        notify(await apiError(res, "Gagal menyimpan belanja"));
        return;
      }
      const { data } = (await res.json()) as {
        data: { purchase: Purchase; member: Member; tier_changed: boolean };
      };
      notify(
        data.tier_changed
          ? `+${data.purchase.points} poin, naik ke ${tierNames[data.member.tier]} ✓`
          : `Belanja disimpan, +${data.purchase.points} poin ✓`,
      );
      setSubtotal(0);
      setNote("");
      if (page === 1) await load();
      else setPage(1);
      await onChanged();
    } catch {
      notify("Gagal menyimpan belanja");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (p: Purchase) => {
    const ok = await confirm({
      message: `Hapus belanja ${rupiah(p.subtotal)} tanggal ${formatDay(p.spent_on)}? Poin dan tier dihitung ulang.`,
      confirmLabel: "Hapus",
      danger: true,
    });
    if (!ok) return;
    setBusy(true);
    try {
      const res = await apiFetch(`${path}/${p.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      notify("Belanja dihapus ✓");
      if (purchases?.length === 1 && page > 1) setPage(page - 1);
      else await load();
      await onChanged();
    } catch {
      notify("Gagal menghapus belanja");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label={`Belanja ${member.name}`} className="mt-4 border-t border-line pt-4">
      {member.status === "active" ? (
        <form onSubmit={(e) => void add(e)} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-xs text-cocoa">
            Subtotal (sebelum pajak & servis)
            <input
              inputMode="numeric"
              required
              placeholder="Rp0"
              value={subtotal ? rupiah(subtotal) : ""}
              onChange={(e) => setSubtotal(Number(e.target.value.replace(/\D/g, "").slice(0, 10)))}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-cocoa">
            Tanggal belanja
            <input
              type="date"
              required
              max={today()}
              value={spentOn}
              onChange={(e) => setSpentOn(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="flex flex-1 flex-col gap-1 text-xs text-cocoa">
            Catatan (opsional)
            <input
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="mis. no. struk"
              className={inputClass}
            />
          </label>
          <button type="submit" disabled={busy || !subtotal} className={primaryActionBtn}>
            Simpan (+{Math.floor(subtotal / 10_000)} poin)
          </button>
        </form>
      ) : (
        <p className="text-sm text-cocoa">Belanja hanya bisa ditambah untuk member aktif.</p>
      )}

      {purchases === null ? (
        <p className="mt-4 text-sm text-cocoa">Memuat…</p>
      ) : purchases.length === 0 ? (
        <p className="mt-4 text-sm text-cocoa">Belum ada belanja.</p>
      ) : (
        <ul className="mt-4 divide-y divide-line text-sm">
          {purchases.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
              <span className="text-cocoa">{formatDay(p.spent_on)}</span>
              <span className="font-medium">{rupiah(p.subtotal)}</span>
              <span className="text-copper">+{number.format(p.points)} poin</span>
              {p.note && <span className="break-all text-cocoa">{p.note}</span>}
              <button type="button" disabled={busy} onClick={() => void remove(p)} className={`${actionBtn} ml-auto`}>
                Hapus
              </button>
            </li>
          ))}
        </ul>
      )}
      <Pager meta={meta} onPage={setPage} />
    </section>
  );
}
