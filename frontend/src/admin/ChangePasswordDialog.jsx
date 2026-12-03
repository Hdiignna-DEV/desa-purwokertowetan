import { useState } from "react";
import { Eye, EyeOff, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api, errMsg } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export const PasswordForm = ({ onDone }) => {
  const { user, setUser } = useAuth();
  const [f, setF] = useState({ old_password: "", new_password: "", confirm: "" });
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (f.new_password !== f.confirm) return toast.error("Konfirmasi kata sandi tidak sama");
    setBusy(true);
    try {
      await api.post("/auth/change-password", { old_password: f.old_password, new_password: f.new_password });
      toast.success("Kata sandi berhasil diganti");
      setUser({ ...user, must_change_password: false });
      setF({ old_password: "", new_password: "", confirm: "" });
      onDone?.();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };
  const field = (k, label) => (
    <div>
      <Label htmlFor={k}>{label}</Label>
      <div className="relative mt-1">
        <Input id={k} type={show ? "text" : "password"} className="h-11 pr-11" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} required data-testid={`pw-${k}-input`} />
        <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-3 text-slate-500" aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} data-testid={`pw-${k}-toggle`}>{show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button>
      </div>
    </div>
  );
  return (
    <form onSubmit={submit} className="space-y-4">
      {field("old_password", "Kata sandi saat ini / sementara")}
      {field("new_password", "Kata sandi baru (min. 8 karakter)")}
      {field("confirm", "Ulangi kata sandi baru")}
      <Button type="submit" disabled={busy} className="w-full h-11 bg-sky-600 hover:bg-sky-700" data-testid="pw-submit-btn">Simpan Kata Sandi</Button>
    </form>
  );
};

export default function ChangePasswordDialog({ forced }) {
  const { logout } = useAuth();

  return (
    <Dialog open>
      <DialogContent className="max-w-md [&>button:last-child]:hidden" onInteractOutside={(e) => forced && e.preventDefault()} data-testid="force-password-dialog">
        {forced && <button type="button" onClick={logout} className="absolute right-4 top-4 rounded-sm p-1 text-slate-500 opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2" aria-label="Keluar" data-testid="force-password-logout-btn"><X className="h-4 w-4" /></button>}
        <DialogHeader>
          <DialogTitle>Ganti Kata Sandi Sementara</DialogTitle>
          <DialogDescription>Demi keamanan, ganti kata sandi sementara Anda sebelum mulai menggunakan panel.</DialogDescription>
        </DialogHeader>
        <PasswordForm />
      </DialogContent>
    </Dialog>
  );
}
