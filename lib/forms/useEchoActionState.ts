"use client";

import { useActionState } from "react";
import { formDataToValues, type EchoValues } from "./values";

export type EchoState<S> = S & { values?: EchoValues };

// เหมือน useActionState แต่เมื่อ action คืน error จะเก็บค่าที่ผู้ใช้กรอกไว้ใน state.values
// เพื่อให้ฟอร์มใส่กลับเป็น defaultValue (กัน React 19 ล้างค่าหลัง Action จบ)
export function useEchoActionState<S extends { error: string | null }>(
  action: (prev: S, formData: FormData) => Promise<S>,
  initialState: S,
  options?: { exclude?: readonly string[] },
) {
  const exclude = options?.exclude;
  return useActionState<EchoState<S>, FormData>(
    async (prev, formData): Promise<EchoState<S>> => {
      const next = await action(prev, formData);
      return next.error
        ? { ...next, values: formDataToValues(formData, exclude) }
        : { ...next, values: undefined };
    },
    initialState as Awaited<EchoState<S>>,
  );
}
