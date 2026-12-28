import { LogOut } from "lucide-react";
import { signOutAction } from "@/app/actions";
import { Button } from "@/components/ui/button";

export function SignOutForm() {
  return <form action={signOutAction}><Button type="submit" variant="ghost" size="icon" className="icon-button" aria-label="Đăng xuất" title="Đăng xuất"><LogOut size={18} aria-hidden="true" /></Button></form>;
}
