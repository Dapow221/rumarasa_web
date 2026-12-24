"use client";

import { actionBtn } from "./AdminShell";

export interface MemberCardActions {
  onShare: () => void;
  onCreate: () => void;
  onEmail: () => void;
  onSend: () => void;
  onCopy: () => void;
  onOpen: () => void;
  onRemove: () => void;
}

interface MemberCardLinkProps {
  token: string | null;
  busy: boolean;
  actions: MemberCardActions;
}

/** The less-used card actions for an active member; sharing the image is on the card itself. */
export function MemberCardLink({ token, busy, actions: a }: MemberCardLinkProps) {
  const buttons = token
    ? [
        { label: "Kirim Link via WA", onClick: a.onSend },
        { label: "Kirim via Email", onClick: a.onEmail },
        { label: "Lihat Kartu", onClick: a.onOpen },
        { label: "Salin Link", onClick: a.onCopy },
        { label: "Hapus Link", onClick: a.onRemove },
      ]
    : [
        { label: "Buat Link Kartu", onClick: a.onCreate },
        { label: "Kirim via Email", onClick: a.onEmail },
      ];
  return buttons.map((b) => (
    <button key={b.label} type="button" disabled={busy} onClick={b.onClick} className={actionBtn}>
      {b.label}
    </button>
  ));
}
