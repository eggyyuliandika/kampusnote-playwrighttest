// @ts-check
import { test, expect } from "@playwright/test";


// @ts-ignore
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

const validNotes = [
  {
    judul: `Catatan Privat ${Date.now()} Playwright`,
    kategori: "Pemrograman Web",
    tanggal: "2026-05-01",
    isi: "Ini isi catatan privat",
    publik: false,
    kasus: "note privat lengkap",
    index: 1,
  },
  {
    judul: `Catatan Publik ${Date.now() + 1} Playwright`,
    kategori: "Basis Data",
    tanggal: "2026-05-01",
    isi: "Ini isi catatan publik",
    publik: true,
    kasus: "note publik lengkap",
    index: 2,
  },
  {
    judul: `Catatan Tanpa Kategori ${Date.now() + 2} Playwright`,
    kategori: "",
    tanggal: "2026-05-01",
    isi: "Ini isi catatan tanpa kategori",
    publik: false,
    kasus: "note tanpa kategori",
    index: 3,
  },
  {
    judul: `Catatan Tanpa Tanggal ${Date.now() + 3} Playwright`,
    kategori: "RPL",
    tanggal: "",
    isi: "Ini isi catatan tanpa tanggal",
    publik: false,
    kasus: "note tanpa tanggal",
    index: 4,
  },
];

for (const {
  judul,
  kategori,
  tanggal,
  isi,
  publik,
  kasus,
  index,
} of validNotes) {
  test(`Create note berhasil - case ${index} (${kasus})`, async ({ page }) => {
    await login(page);

    await page.getByRole("button", { name: "+ Catatan Baru" }).click();

    await page.locator("#note-title").fill(judul);
    if (kategori) {
      await page.locator("#note-category").selectOption(kategori);
    }
    if (tanggal) {
      await page.locator("#note-date").fill(tanggal);
    }
    await page.locator("#note-content").fill(isi);
    if (publik) {
      await page.locator("#note-public").check();
    }

    await expect(page.locator("#notes-container")).toBeVisible({
      timeout: 10000,
    });

    await expect(
      page.locator(".note-card-title", { hasText: judul }).first(),
    ).toBeVisible();
  });
}

const invalidNotes = [
  {
    judul: "a".repeat(150),
    kategori: "Basis Data",
    tanggal: "2026-05-01",
    isi: "tes playwright judul > 100",
    publik: false,
    kasus: "semua kosong",
  },
  {
    judul: "",
    kategori: "",
    tanggal: "",
    isi: "",
    publik: false,
    kasus: "semua kosong",
  },
  {
    judul: "",
    kategori: "Basis Data",
    tanggal: "2026-05-01",
    isi: "Isi catatan playwright test",
    publik: false,
    kasus: "judul kosong",
  },
  {
    judul: "  ",
    kategori: "Basis Data",
    tanggal: "2026-05-01",
    isi: "Isi catatan playwright test",
    publik: false,
    kasus: "judul hanya spasi",
  },
  {
    judul: "<script>alert(1)</script>",
    kategori: "Basis Data",
    tanggal: "2026-05-01",
    isi: "Isi catatan playwright test",
    publik: false,
    kasus: "XSS injection di judul",
  },
  {
    judul: "Catatan Test playwright test",
    kategori: "Basis Data",
    tanggal: "2026-05-01",
    isi: "",
    publik: false,
    kasus: "isi catatan kosong",
  },
];

invalidNotes.forEach(
  ({ judul, kategori, tanggal, isi, publik, kasus }, index) => {
    test(`Create note gagal - case ${index + 1} (${kasus})`, async ({
      page,
    }) => {
      await login(page);

      await page.getByRole("button", { name: "+ Catatan Baru" }).click();

      await page.locator("#note-title").fill(judul);
      if (kategori) {
        await page.locator("#note-category").selectOption(kategori);
      }
      if (tanggal) {
        await page.locator("#note-date").fill(tanggal);
      }
      await page.locator("#note-content").fill(isi);
      if (publik) {
        await page.locator("#note-public").check();
      }

      await page.locator("#save-btn").click();
      await page.waitForTimeout(2000);

      // Cek masih di halaman editor
      await expect(page.locator("#note-form")).toBeVisible();

      // Cek tidak pindah ke dashboard
      await expect(page.locator("#notes-container")).not.toBeVisible();
    });
  },
);
