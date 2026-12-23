// แหล่งความจริงเดียวของเมนูลัดบน Dashboard
//
// กติกา: ใส่ได้เฉพาะ route ที่ "เข้าตรงได้จริง" — ไม่ต้องมี [param]
// route ของตอน / ตัวละคร / asset อยู่ใต้ `channels/[id]/` ทั้งหมด จึงลิงก์ตรงจาก
// Dashboard ไม่ได้ ต้องเข้าทาง workspace → channel ก่อน (ดู NAV_PATH_HINT)
//
// `links.test.ts` จะ fail ถ้ามี href ที่ไม่มีไฟล์ page.tsx จริง หรือ href ที่ต้องใช้
// segment แบบ [param] — กันเมนูลิงก์ตายเวลา route ถูกย้าย/เปลี่ยนชื่อ

export type NavLink = {
  href: string;
  label: string;
  description: string;
};

export const DASHBOARD_NAV_LINKS: NavLink[] = [
  {
    href: "/workspaces",
    label: "Workspaces",
    description:
      "ทางเข้าหลัก — สร้างหรือเปิด workspace แล้วไปต่อที่ช่องข้างใน",
  },
];

// เมนูหลักของ shell ร่วม (`app/(app)/layout.tsx`) — กติกาเดียวกับด้านบน:
// ต้องเป็น route static ที่เข้าตรงได้จริง ไม่มี [param]
export const APP_NAV_LINKS: NavLink[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    description: "ภาพรวมและสถานะการเชื่อมต่อ",
  },
  DASHBOARD_NAV_LINKS[0],
];

// ส่วนย่อยใต้ `channels/[id]/` ที่ลิงก์ลัด (deep link) จาก shell ได้
// segment ต้องมี `app/(app)/channels/[id]/<segment>/page.tsx` จริง —
// `links.test.ts` ตรวจให้ กันลิงก์ตายเวลา route ถูกย้าย/เปลี่ยนชื่อ
export const CHANNEL_NAV_SECTIONS = [
  { segment: "episodes", label: "ตอน" },
  { segment: "characters", label: "ตัวละคร" },
  { segment: "assets", label: "Asset" },
] as const;

export type ChannelNavLink = { href: string; label: string };

export function channelNavLinks(channelId: string): ChannelNavLink[] {
  const id = encodeURIComponent(channelId);
  return CHANNEL_NAV_SECTIONS.map((s) => ({
    href: `/channels/${id}/${s.segment}`,
    label: s.label,
  }));
}

// เส้นทางใช้งานจริงของระบบ — ข้อความคงที่ ไม่ query อะไร
// มีไว้เพราะเมนูลัดชี้ได้แค่ /workspaces ผู้ใช้จึงต้องรู้ว่าไปต่อทางไหน
export const NAV_PATH_HINT =
  "เส้นทางใช้งาน: Workspace → ช่อง (channel) → ตอน / ตัวละคร / asset";
