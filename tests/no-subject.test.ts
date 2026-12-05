import { describe, expect, it } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "eq-no-subject-"));
process.env.DATA_DIR = dir;
process.env.SMS_DEV_OUTBOX = "1";

const lastText = () => {
  const files = fs.readdirSync(path.join(dir, "outbox")).filter((f) => f.includes("sms")).sort();
  return fs.readFileSync(path.join(dir, "outbox", files.at(-1)!), "utf8");
};

describe("a message with no subject", () => {
  it("texts just the message (no start of it repeated as a subject); a subject still leads when there is one", async () => {
    const { useTestDb } = await import("@/lib/db");
    const d = useTestDb(`
      INSERT INTO wards (id, name, timezone) VALUES (1, 'W', 'America/Boise');
      INSERT INTO members (id, ward_id, name, display_name, email, phone, contact_pref, role) VALUES
        (1, 1, 'P', 'Pres', 'p@x.com', NULL, 'email', 'presidency'),
        (2, 1, 'A', 'Amy', NULL, '+12085550002', 'text', 'member');
    `);
    d.exec("UPDATE wards SET texting_enabled = 1; UPDATE members SET sms_consent_at = datetime('now') WHERE id = 2");
    const org = (d.prepare("SELECT org_id FROM org_members WHERE member_id = 1 AND role = 'presidency'").get() as { org_id: number }).org_id;
    const { sendToAudience } = await import("@/lib/groups");
    const body = "We have been asked to help set up tables and chairs for the ward Christmas party. Please come at 2 PM.";
    await sendToAudience({ orgId: org, senderId: 1, audience: "everyone", title: "", body, tz: "America/Boise" });
    const text = lastText();
    expect(text).toContain(`: ${body}`);
    expect(text.split("We have been asked").length - 1).toBe(1);
    // In the app's lists it still has a heading (the start of the message).
    expect((d.prepare("SELECT title FROM messages ORDER BY id DESC").get() as { title: string }).title).toMatch(/^We have been asked/);

    await sendToAudience({ orgId: org, senderId: 1, audience: "everyone", title: "Christmas party setup", body: "Please come at 2 PM.", tz: "America/Boise" });
    expect(lastText()).toContain("Christmas party setup. Please come at 2 PM.");
  });
});
