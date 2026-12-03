// Salin teks ke papan klip. Mengembalikan true/false agar pemanggil bisa menampilkan pesan yang jujur.
// navigator.clipboard hanya ada di HTTPS/localhost, jadi ada cadangan lewat execCommand.
// Cadangan dipasang DI DALAM dialog yang sedang terbuka, karena dialog (Radix) mengunci fokus
// sehingga textarea di luar dialog tidak bisa dipilih.
export async function copyText(text) {
  const value = String(text ?? "");
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    /* lanjut ke cadangan */
  }
  const host = document.querySelector('[role="dialog"]') || document.body;
  const t = document.createElement("textarea");
  t.value = value;
  t.setAttribute("readonly", "");
  Object.assign(t.style, { position: "fixed", top: "0", left: "0", opacity: "0", pointerEvents: "none" });
  const prev = document.activeElement;
  host.appendChild(t);
  t.focus();
  t.select();
  t.setSelectionRange(0, value.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  t.remove();
  if (prev && prev.focus) prev.focus();
  return ok;
}
