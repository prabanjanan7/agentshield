import { test, expect } from "@playwright/test";
test.use({ channel: "msedge", reducedMotion: "reduce" });
test("shared simulation", async ({ page: p }) => {
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const click = (name) =>
    p.getByRole("button", { name, exact: true }).click({ timeout: 4000 });
  const role = (name) =>
    p.getByLabel("Workspace", { exact: true }).selectOption(name);
  await p.goto(process.env.DEMO_URL || "http://localhost:5173");
  await p
    .getByText("Shopping Assistant", { exact: true })
    .first()
    .waitFor({ timeout: 7000 });
  await p.waitForTimeout(600);
  await click("Simulator");
  for (const [label, status] of [
    ["Normal", "Allow"],
    ["Frozen agent", "Reject"],
    ["Limit violation", "Reject"],
    ["New merchant", "Hold"],
  ]) {
    await click(label);
    await click("Run security checks");
    await expect(p.locator(".relay .badge")).toHaveText(status);
  }
  await click("Simulate duplicate request");
  await expect(p.locator(".relay")).toContainText("Duplicate");
  await p.locator(".nav").filter({ hasText: "Approvals" }).click();
  await p.getByText("Approve merchant for 30 days").first().click();
  await click("Confirm");
  await p.reload();
  await expect(p.locator(".stat strong").first()).toHaveText("₹81,000");
  await click("Register agent");
  await p.getByLabel("Agent name").fill("Test helper");
  for (let i = 0; i < 5; i++) await click("Continue");
  await click("Activate agent");
  await expect(p.locator(".agent")).toHaveCount(3);
  await role("Bank Admin");
  await click("Analytics");
  await expect(p.locator(".recharts-surface").first()).toBeVisible();
  await click("Audit Logs");
  await expect(p.locator("main")).toContainText("Registered Test helper");
  await role("Operator");
  await p.getByText("Investigate", { exact: true }).first().click();
  await click("Mark resolved");
  await click("Confirm");
  await click("Case History");
  await expect(p.locator(".badge")).toHaveText("Resolved");
  await role("Consumer");
  await p.setViewportSize({ width: 375, height: 820 });
  expect(await p.evaluate(() => document.body.scrollWidth)).toBe(375);
  await click("Menu");
  await click("Simulator");
  await click("Reset demo");
  await click("Confirm");
  expect(errors).toEqual([]);
});
test("mandate enforced across tabs", async ({ page: p, context }) => {
  const url = process.env.DEMO_URL || "http://localhost:5173";
  await p.goto(url);
  const click = (page, name) =>
    page.getByRole("button", { name, exact: true }).click({ timeout: 5000 });
  await click(p, "Mandates");
  const other = await context.newPage();
  await other.goto(url);
  await other.locator(".nav").filter({ hasText: "Approvals" }).click();
  await p.getByLabel("Per transaction").fill("800");
  await click(p, "Save mandate");
  await click(p, "Confirm");
  await expect(other.getByRole("status")).toContainText("Mandate saved");
  await click(other, "Approve once");
  await click(other, "Confirm");
  await expect(p.getByRole("status")).toContainText(
    "Transaction limit exceeded",
  );
  await click(p, "Dashboard");
  await expect(p.locator(".stat strong").first()).toHaveText("₹85,000");
  await p.locator(".nav").filter({ hasText: "Notifications" }).click();
  await click(p, "Mark all as read");
  await expect(p.getByText("No unread alerts.")).toBeVisible();
});
