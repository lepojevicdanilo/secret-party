"use client";
import { useState } from "react";
export default function DeleteAction({ onDelete, label = "Obriši", name = "stavku" }) {
  const [busy,setBusy]=useState(false);
  async function remove() {
    if(busy || !window.confirm("Trajno obrisati "+name+"? Ova radnja se ne može opozvati.")) return;
    setBusy(true);
    try { await onDelete(); } finally { setBusy(false); }
  }
  return <button type="button" className="delete-action" disabled={busy} onClick={remove}>{busy?"Brisanje…":label}</button>;
}
