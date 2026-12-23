// ช่วยคืนค่าที่ผู้ใช้กรอกกลับเข้าฟอร์ม หลัง server action คืน {error}
// เหตุผล: React 19 ล้างค่าฟอร์มแบบ uncontrolled (defaultValue) หลัง Action จบเสมอ
// แม้ validation ไม่ผ่าน → ต้องเก็บค่าที่ส่งไว้ใน state แล้วใส่กลับเป็น defaultValue
// (ทำงานฝั่ง client ล้วน ค่าไม่ถูกส่งซ้ำไป server และไม่แตะ server action ใด ๆ)

export type EchoValues = Record<string, string | string[]>;

// ชื่อฟิลด์ที่ห้ามคืนกลับเข้า DOM/state เด็ดขาด (รหัสผ่าน/โทเคน/คีย์)
const SECRET_KEY = /pass(word)?|token|secret|api[_-]?key/i;

export function formDataToValues(
  fd: FormData,
  exclude: readonly string[] = [],
): EchoValues {
  const out: EchoValues = {};
  for (const [key, value] of fd.entries()) {
    if (typeof value !== "string") continue; // ไม่เก็บไฟล์
    if (key.startsWith("$ACTION")) continue; // ฟิลด์ภายในของ React/Next
    if (exclude.includes(key) || SECRET_KEY.test(key)) continue;
    const cur = out[key];
    if (cur === undefined) out[key] = value;
    else if (Array.isArray(cur)) cur.push(value);
    else out[key] = [cur, value];
  }
  return out;
}

// ค่าของฟิลด์: ถ้ามี values (กรอกแล้ว error) ใช้ค่านั้น ไม่งั้นใช้ fallback (ค่าเริ่มต้น/ค่าจาก DB)
export function fv(
  values: EchoValues | undefined,
  key: string,
  fallback = "",
): string {
  const v = values?.[key];
  if (v === undefined) return fallback;
  return Array.isArray(v) ? (v[0] ?? fallback) : v;
}

// checkbox ที่ไม่ถูกติ๊กจะไม่อยู่ใน FormData → ถ้ามี values แล้วไม่มีคีย์ = ผู้ใช้ติ๊กออก (ห้ามย้อนไปใช้ค่าเริ่มต้น)
export function fchecked(
  values: EchoValues | undefined,
  key: string,
  fallback: boolean,
): boolean {
  return values ? values[key] !== undefined : fallback;
}
