import { describe, it, expect } from "vitest";
import { formDataToValues, fv, fchecked } from "./values";

function fd(entries: [string, string | Blob][]): FormData {
  const f = new FormData();
  for (const [k, v] of entries) f.append(k, v);
  return f;
}

describe("formDataToValues", () => {
  it("เก็บค่าข้อความ และรวมคีย์ซ้ำเป็น array", () => {
    const v = formDataToValues(fd([["a", "1"], ["b", "x"], ["b", "y"]]));
    expect(v).toEqual({ a: "1", b: ["x", "y"] });
  });
  it("ไม่เก็บ password/token/secret/api_key (กรองตามชื่อฟิลด์)", () => {
    const v = formDataToValues(
      fd([["email", "a@b.c"], ["password", "p"], ["new_password", "q"], ["access_token", "t"], ["client_secret", "s"], ["api_key", "k"]]),
    );
    expect(v).toEqual({ email: "a@b.c" });
  });
  it("ข้ามไฟล์และฟิลด์ภายใน $ACTION*", () => {
    const v = formDataToValues(fd([["f", new Blob(["x"])], ["$ACTION_ID_x", ""], ["n", "ok"]]));
    expect(v).toEqual({ n: "ok" });
  });
  it("exclude ฟิลด์ที่ระบุ", () => {
    expect(formDataToValues(fd([["a", "1"], ["b", "2"]]), ["b"])).toEqual({ a: "1" });
  });
});

describe("fv / fchecked", () => {
  it("fv: ไม่มี values → fallback, มี values → ใช้ค่านั้น (รวมสตริงว่าง = ผู้ใช้ลบเอง)", () => {
    expect(fv(undefined, "a", "d")).toBe("d");
    expect(fv({ a: "x" }, "a", "d")).toBe("x");
    expect(fv({ a: "" }, "a", "d")).toBe("");
    expect(fv({}, "a", "d")).toBe("d");
  });
  it("fchecked: มี values แล้วไม่มีคีย์ = ผู้ใช้ติ๊กออก", () => {
    expect(fchecked(undefined, "k", true)).toBe(true);
    expect(fchecked({ k: "on" }, "k", false)).toBe(true);
    expect(fchecked({ other: "1" }, "k", true)).toBe(false);
  });
});
