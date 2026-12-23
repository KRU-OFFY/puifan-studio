// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, fireEvent, act, cleanup } from "@testing-library/react";

const err = { error: "validation ไม่ผ่าน (จำลอง)", message: null };
vi.mock("@/lib/character/actions", () => ({
  createCharacter: vi.fn(async () => err),
  updateCharacter: vi.fn(async () => err),
}));
vi.mock("@/lib/channel/actions", () => ({ createChannel: vi.fn(async () => err) }));
vi.mock("@/lib/workspace/actions", () => ({
  createWorkspace: vi.fn(async () => err),
  renameWorkspace: vi.fn(async () => err),
}));
vi.mock("@/lib/asset/actions", () => ({
  createAssetWithRights: vi.fn(async () => err),
  updateAssetWithRights: vi.fn(async () => err),
}));
vi.mock("@/lib/episode/actions", () => ({
  createEpisode: vi.fn(async () => err),
  updateEpisode: vi.fn(async () => err),
  transitionEpisode: vi.fn(async () => err),
  deleteEpisode: vi.fn(async () => err),
  linkCharacter: vi.fn(async () => err),
  unlinkCharacter: vi.fn(),
}));
const authAction = vi.fn(async () => err);

import { CreateCharacterForm, EditCharacterForm } from "./CharacterForms";
import { CreateChannelForm } from "./ChannelForms";
import { CreateWorkspaceForm, RenameWorkspaceForm } from "./WorkspaceForms";
import { CreateAssetForm, EditAssetForm } from "./AssetForms";
import { CreateEpisodeForm, EditEpisodeForm } from "./EpisodeForms";
import { AuthForm } from "./AuthForm";

afterEach(cleanup);

type El = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const q = (c: HTMLElement, name: string) => c.querySelector(`[name="${name}"]`) as El;

async function submitWithError(c: HTMLElement, typed: Record<string, string>) {
  for (const [k, v] of Object.entries(typed)) fireEvent.change(q(c, k), { target: { value: v } });
  await act(async () => { fireEvent.submit(c.querySelector("form")!); });
  await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
  expect(c.querySelector('[role="alert"]')).toBeTruthy(); // action คืน error จริง
}

describe("ค่าฟอร์มต้องไม่หายหลัง action คืน {error} (Codex P2 / React 19)", () => {
  it("CreateCharacterForm (รวม checkbox ที่ติ๊กออก)", async () => {
    const { container: c } = render(<CreateCharacterForm channelId="c1" />);
    fireEvent.click(q(c, "appears_P1")); // ติ๊กเข้า
    await submitWithError(c, { name: "น้องปุย", slug: "nong-pui", description: "ตัวเอก" });
    expect(q(c, "name").value).toBe("น้องปุย");
    expect(q(c, "slug").value).toBe("nong-pui");
    expect(q(c, "description").value).toBe("ตัวเอก");
    expect((q(c, "appears_P1") as HTMLInputElement).checked).toBe(true);
  });
  it("EditCharacterForm: ผู้ใช้ติ๊กออกแล้ว error ต้องคงสถานะ 'ไม่ติ๊ก' (ไม่ย้อนไปค่าจาก DB)", async () => {
    const d = { name: "A", slug: "a", type: "character", role: null, species: null, description: null,
      image_prompt: null, anchor_image_url: null, appearance: {}, voice: {}, personality: [], forbidden: [], appears_in: ["P1"] };
    const { container: c } = render(<EditCharacterForm characterId="x" defaults={d} />);
    expect((q(c, "appears_P1") as HTMLInputElement).checked).toBe(true);
    fireEvent.click(q(c, "appears_P1")); // ติ๊กออก
    await submitWithError(c, { name: "ชื่อใหม่" });
    expect(q(c, "name").value).toBe("ชื่อใหม่");
    expect((q(c, "appears_P1") as HTMLInputElement).checked).toBe(false);
  });
  it("CreateChannelForm", async () => {
    const { container: c } = render(<CreateChannelForm workspaceId="w" />);
    await submitWithError(c, { name: "ปุยฝัน", slug: "puifun" });
    expect(q(c, "name").value).toBe("ปุยฝัน");
    expect(q(c, "slug").value).toBe("puifun");
  });
  it("Create/RenameWorkspaceForm", async () => {
    const a = render(<CreateWorkspaceForm />);
    await submitWithError(a.container, { name: "Studio", timezone: "Asia/Tokyo" });
    expect(q(a.container, "name").value).toBe("Studio");
    expect(q(a.container, "timezone").value).toBe("Asia/Tokyo");
    cleanup();
    const b = render(<RenameWorkspaceForm id="1" currentName="เดิม" />);
    await submitWithError(b.container, { name: "ใหม่" });
    expect(q(b.container, "name").value).toBe("ใหม่");
  });
  it("Create/EditAssetForm", async () => {
    const a = render(<CreateAssetForm channelId="c" episodes={[]} />);
    await submitWithError(a.container, { storage_path: "assets/x.png", tool_used: "Firefly", prompt_used: "แมวน้อย" });
    expect(q(a.container, "storage_path").value).toBe("assets/x.png");
    expect(q(a.container, "tool_used").value).toBe("Firefly");
    expect(q(a.container, "prompt_used").value).toBe("แมวน้อย");
    cleanup();
    const defaults = { type: "image", role: null, title: "เดิม", episode_id: null, storage_path: "p", source_tool: null,
      tool_used: "t", plan: null, model: null, prompt_used: null, source_url: null, license_note: null, exported_at: "2026-01-01" };
    const b = render(<EditAssetForm assetId="1" defaults={defaults} episodes={[]} />);
    await submitWithError(b.container, { title: "แก้แล้ว" });
    expect(q(b.container, "title").value).toBe("แก้แล้ว");
  });
  it("Create/EditEpisodeForm", async () => {
    const a = render(<CreateEpisodeForm channelId="c" pillars={[{ id: "p1", name: "นิทาน" }]} />);
    await submitWithError(a.container, { title: "คืนที่ดาวหล่น", pillar_id: "p1" });
    expect(q(a.container, "title").value).toBe("คืนที่ดาวหล่น");
    expect(q(a.container, "pillar_id").value).toBe("p1");
    cleanup();
    const ep = { id: "1", title: "เดิม", script: "บทเดิม", pillar_id: null };
    const b = render(<EditEpisodeForm episode={ep} pillars={[]} />);
    await submitWithError(b.container, { script: "บทที่พิมพ์ค้างไว้" });
    expect(q(b.container, "script").value).toBe("บทที่พิมพ์ค้างไว้");
  });
  it("AuthForm: คืน email แต่ห้ามคืน password", async () => {
    const { container: c } = render(<AuthForm action={authAction} submitLabel="เข้าสู่ระบบ" footer={null} />);
    await submitWithError(c, { email: "a@b.com", password: "secret-pass-123" });
    expect(q(c, "email").value).toBe("a@b.com");
    expect(q(c, "password").value).toBe("");
  });
});
