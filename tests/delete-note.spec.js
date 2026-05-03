// @ts-check
import { test, expect } from "@playwright/test";

/**
 * @param {import('@playwright/test').Page} page
 */
async function login(page) {
  await page.goto("https://kampusnote-api.budasuyasa.workers.dev/");
  const loginForm = page.locator("#login-form");
  await loginForm.getByLabel("Email").fill("alice@kampus.ac.id");
  await loginForm.getByLabel("Password").fill("password123");
  await loginForm.getByRole("button", { name: "Masuk" }).click();
  await expect(page.locator("#notes-container")).toBeVisible({
    timeout: 10000,
  });
}

// @ts-ignore
async function createNote(page) {
  const judul = `Note Delete Test ${Date.now()}`;

  await page.getByRole("button", { name: "+ Catatan Baru" }).click();
  await page.locator("#note-title").fill(judul);
  await page.locator("#note-category").selectOption("Basis Data");
  await page.locator("#note-date").fill("2026-05-01");
  await page
    .locator("#note-content")
    .fill("Ini adalah isi catatan untuk pengetesan Playwright.");

  const alertPromise = page
    .locator("#editor-alert")
    .waitFor({ state: "visible", timeout: 10000 })
    .catch(() => null);

  await page.locator("#save-btn").click();
  await alertPromise;

  await expect(page.locator("#notes-container")).toBeVisible({
    timeout: 10000,
  });

  return judul;
}

test("Delete note berhasil - klik konfirmasi Hapus", async ({ page }) => {
  await login(page);

  const judul = await createNote(page);

  await expect(
    page.locator(".note-card-title", { hasText: judul }).first(),
  ).toBeVisible();

  const noteCard = page.locator(".note-card", { hasText: judul }).first();
  await noteCard.locator("button", { hasText: "Hapus" }).click();

  await expect(page.locator("#delete-modal")).toBeVisible();
  await expect(page.getByText("Hapus Catatan?")).toBeVisible();
  await expect(
    page.getByText("Catatan yang dihapus tidak dapat dikembalikan."),
  ).toBeVisible();

  await page
    .locator("#delete-modal")
    .getByRole("button", { name: "Hapus" })
    .click();

  await expect(page.locator("#delete-modal")).not.toBeVisible({
    timeout: 5000,
  });

  await page.waitForTimeout(2000);

  await expect(
    page.locator(".note-card-title", { hasText: judul }),
  ).not.toBeVisible();
});

test("Delete note batal - klik tombol Batal", async ({ page }) => {
  await login(page);

  const judul = await createNote(page);

  await expect(
    page.locator(".note-card-title", { hasText: judul }).first(),
  ).toBeVisible();

  const noteCard = page.locator(".note-card", { hasText: judul }).first();
  await noteCard.locator("button", { hasText: "Hapus" }).click();

  await expect(page.locator("#delete-modal")).toBeVisible();

  await page
    .locator("#delete-modal")
    .getByRole("button", { name: "Batal" })
    .click();

  await expect(page.locator("#delete-modal")).not.toBeVisible({
    timeout: 5000,
  });

  await expect(
    page.locator(".note-card-title", { hasText: judul }).first(),
  ).toBeVisible();
});

test("Delete note batal - klik di luar modal", async ({ page }) => {
  await login(page);

  const judul = await createNote(page);

  await expect(
    page.locator(".note-card-title", { hasText: judul }).first(),
  ).toBeVisible();

  const noteCard = page.locator(".note-card", { hasText: judul }).first();
  await noteCard.locator("button", { hasText: "Hapus" }).click();

  await expect(page.locator("#delete-modal")).toBeVisible();

  await page.locator("#delete-modal").click({ position: { x: 10, y: 10 } });

  await page.waitForTimeout(1000);

  await expect(
    page.locator(".note-card-title", { hasText: judul }).first(),
  ).toBeVisible();
});
