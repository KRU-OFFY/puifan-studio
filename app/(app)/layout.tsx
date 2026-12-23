import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logout } from "@/lib/auth/actions";
import { APP_NAV_LINKS, channelNavLinks } from "@/lib/nav/links";
import { reportError } from "@/lib/errors.server";

export const dynamic = "force-dynamic";

// เพดานจำนวนช่องที่แสดงใน shell — กันเมนูยาวเกินและ query ไม่ถูกจำกัด
const MAX_NAV_CHANNELS = 20;

type NavChannel = { id: string; name: string; status: string };

// Shell ร่วมของทุกหน้าใน (app): เมนูหลัก + ลิงก์ลัดช่อง + ออกจากระบบ
// หมายเหตุความปลอดภัย: layout ไม่ใช่จุดบังคับสิทธิ์เดียว (หน้าแต่ละหน้า render คู่ขนานกับ layout)
// → ทุกหน้ายังต้องตรวจ session/RLS ของตัวเองต่อไป; ที่นี่ตรวจซ้ำเป็น defense in depth เท่านั้น
export default async function AppLayout({ children }: { children: ReactNode }) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // RLS ตัดให้เหลือเฉพาะช่องใน workspace ที่ผู้ใช้เป็นสมาชิก — ไม่ใช้ service role
  const { data, error } = await supabase
    .from("channels")
    .select("id, name, status")
    .order("created_at", { ascending: true })
    .limit(MAX_NAV_CHANNELS);

  // สาเหตุจริงไป log ฝั่ง server เท่านั้น ผู้ใช้เห็นข้อความที่ปลอดภัย
  const channelsError = error ? reportError("layout.channels", error) : null;
  const channels = (data ?? []) as NavChannel[];

  return (
    <>
      <header className="app-shell">
        <div className="app-shell-row">
          <Link href="/dashboard" className="app-shell-brand">
            ปุยฝัน · Puifun
          </Link>
          <nav aria-label="เมนูหลัก" className="app-shell-links">
            {APP_NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="app-shell-user">
            <span className="app-shell-email" title={user.email ?? undefined}>
              {user.email}
            </span>
            <form action={logout}>
              <button type="submit" className="auth-submit app-shell-logout">
                ออกจากระบบ
              </button>
            </form>
          </div>
        </div>

        <nav aria-label="ช่องของฉัน" className="app-shell-channels">
          <span className="app-shell-label">ช่อง</span>
          {channelsError && (
            <span className="auth-error">โหลดรายการช่องไม่สำเร็จ: {channelsError}</span>
          )}
          {!channelsError && channels.length === 0 && (
            <span className="app-shell-muted">
              ยังไม่มีช่อง — เริ่มที่ <Link href="/workspaces">Workspaces</Link>
            </span>
          )}
          {channels.map((ch) => (
            <span key={ch.id} className="app-shell-channel">
              <Link href={`/channels/${encodeURIComponent(ch.id)}`}>
                <strong>{ch.name}</strong>
              </Link>
              {ch.status !== "approved" && (
                <span className="app-shell-muted"> (ร่าง)</span>
              )}
              {channelNavLinks(ch.id).map((l) => (
                <Link key={l.href} href={l.href} className="app-shell-sub">
                  {l.label}
                </Link>
              ))}
            </span>
          ))}
        </nav>
      </header>
      {children}
    </>
  );
}
