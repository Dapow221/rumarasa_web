"use client";

import { useState, type ReactNode } from "react";
import {
  StatusPill,
  actionBtn,
  formatDay,
  formatTimestamp,
  primaryActionBtn,
  waChat,
} from "./AdminShell";
import { MemberCardLink, type MemberCardActions } from "./MemberCardLink";
import { MemberPurchases, rupiah } from "./MemberPurchases";

export type MemberStatus = "pending" | "active" | "rejected" | "suspended";
export type MemberTier = "silver" | "gold" | "platinum";

export interface Member {
  id: number;
  member_no: string | null;
  name: string;
  phone: string;
  email: string;
  birthday: string;
  address: string;
  status: MemberStatus;
  tier: MemberTier;
  card_token: string | null;
  card_sent_at: string | null;
  created_at: string;
  /** Missing when the API predates member purchases. */
  spent_this_year?: number;
  points?: number;
}

export type MemberPatch = Partial<Pick<Member, "status" | "tier">>;

export const memberStatusLabels: Record<MemberStatus, string> = {
  pending: "Menunggu",
  active: "Aktif",
  rejected: "Ditolak",
  suspended: "Ditangguhkan",
};

interface MemberCardProps {
  member: Member;
  busy: boolean;
  onUpdate: (patch: MemberPatch, doneMessage: string) => void;
  onDelete: () => void;
  onPurchasesChanged: () => Promise<void>;
  card: MemberCardActions;
}

export function MemberCard({ member: m, busy, onUpdate, onDelete, onPurchasesChanged, card }: MemberCardProps) {
  const [showPurchases, setShowPurchases] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const hasPurchases = m.member_no !== null && m.points !== undefined;
  return (
    <article className="border border-line bg-cream-card p-4 md:p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="font-serif text-xl font-medium">{m.name}</h2>
        <StatusPill status={m.status} label={memberStatusLabels[m.status]} />
        {m.member_no && <span className="text-xs tracking-[1px] text-cocoa">{m.member_no}</span>}
        <span className="ml-auto text-xs text-cocoa">Daftar {formatTimestamp(m.created_at)}</span>
      </div>
      <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1 text-sm font-light text-cocoa sm:grid-cols-2">
        <div>
          <dt className="sr-only">Telepon</dt>
          <dd>
            <a href={waChat(m.phone)} target="_blank" rel="noopener noreferrer" className="hover:text-copper">
              +{m.phone}
            </a>
          </dd>
        </div>
        <div>
          <dt className="sr-only">Email</dt>
          <dd className="break-all">{m.email}</dd>
        </div>
        <div>
          <dt className="inline">Lahir: </dt>
          <dd className="inline">{formatDay(m.birthday)}</dd>
        </div>
        <div>
          <dt className="sr-only">Alamat</dt>
          <dd>{m.address}</dd>
        </div>
        {hasPurchases && (
          <>
            <div>
              <dt className="inline">Belanja tahun ini: </dt>
              <dd className="inline font-medium text-espresso">{rupiah(m.spent_this_year ?? 0)}</dd>
            </div>
            <div>
              <dt className="inline">Poin: </dt>
              <dd className="inline font-medium text-espresso">{m.points?.toLocaleString("id-ID")}</dd>
            </div>
          </>
        )}
      </dl>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {m.status === "pending" && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => onUpdate({ status: "active" }, "Member disetujui ✓")}
              className={primaryActionBtn}
            >
              Setujui
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onUpdate({ status: "rejected" }, "Pendaftaran ditolak")}
              className={actionBtn}
            >
              Tolak
            </button>
          </>
        )}
        {m.status === "active" && (
          <button type="button" disabled={busy} onClick={card.onShare} className={primaryActionBtn}>
            Bagikan Kartu Member
          </button>
        )}
        {(m.status === "suspended" || m.status === "rejected") && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onUpdate({ status: "active" }, "Member diaktifkan ✓")}
            className={primaryActionBtn}
          >
            Aktifkan
          </button>
        )}
        {hasPurchases && (
          <button
            type="button"
            aria-expanded={showPurchases}
            onClick={() => setShowPurchases((v) => !v)}
            className={actionBtn}
          >
            {showPurchases ? "Tutup Belanja" : "Belanja & Poin"}
          </button>
        )}
        <button
          type="button"
          aria-expanded={showOptions}
          onClick={() => setShowOptions((v) => !v)}
          className={actionBtn}
        >
          {showOptions ? "Tutup Opsi" : "Opsi Lain"}
        </button>
        <label className="flex items-center gap-2 text-xs tracking-[1px] text-cocoa uppercase sm:ml-auto">
          Tier
          <select
            value={m.tier}
            disabled={busy}
            onChange={(e) => onUpdate({ tier: e.target.value as MemberTier }, "Tier diubah ✓")}
            className="cursor-pointer border border-line bg-cream px-2 py-1 text-xs uppercase"
          >
            <option value="silver">Silver</option>
            <option value="gold">Gold</option>
            <option value="platinum">Platinum</option>
          </select>
        </label>
      </div>
      {showOptions && (
        <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4">
          {m.status === "active" && (
            <OptionRow label="Kartu">
              <MemberCardLink token={m.card_token} busy={busy} actions={card} />
              {m.card_sent_at && (
                <span className="text-xs text-cocoa">Terkirim {formatTimestamp(m.card_sent_at)}</span>
              )}
            </OptionRow>
          )}
          <OptionRow label="Akun">
            {m.status === "active" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onUpdate({ status: "suspended" }, "Member ditangguhkan")}
                className={actionBtn}
              >
                Tangguhkan
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={onDelete}
              className="cursor-pointer rounded-full border border-red-700/40 px-3.5 py-1.5 text-xs tracking-[1px] text-red-700 uppercase transition-colors hover:border-red-700 disabled:opacity-50"
            >
              Hapus Member
            </button>
          </OptionRow>
        </div>
      )}
      {hasPurchases && showPurchases && <MemberPurchases member={m} onChanged={onPurchasesChanged} />}
    </article>
  );
}

function OptionRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-full text-xs text-cocoa sm:w-14">{label}</span>
      {children}
    </div>
  );
}
