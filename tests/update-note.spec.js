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

// @ts-ignore
async function createAndOpenNoteEditor(page, judulAwal) {
  await page.getByRole("button", { name: "+ Catatan Baru" }).click();
  await page.locator("#note-title").fill(judulAwal);
  await page.locator("#note-category").selectOption("Basis Data");
  await page.locator("#note-content").fill("Isi awal sebelum diedit");
  await page.locator("#save-btn").click();

  await expect(page.locator("#notes-container")).toBeVisible({
    timeout: 15000,
  });
  await expect(
    page.locator(".note-card-title", { hasText: judulAwal }).first(),
  ).toBeVisible({ timeout: 10000 });

  await page.getByRole("button", { name: "Edit" }).first().click();
  await expect(page.locator("#note-form")).toBeVisible({ timeout: 10000 });
}

const validEdits = [
  {
    judul: `Edit Judul Baru ${Date.now()} Playwright`,
    kategori: "Pemrograman Web",
    tanggal: "2026-06-01",
    isi: "Isi catatan setelah diedit",
    publik: false,
    kasus: "edit semua field lengkap",
    index: 1,
  },
  {
    judul: `Edit Publik ${Date.now() + 1} Playwright`,
    kategori: "Basis Data",
    tanggal: "2026-06-01",
    isi: "Isi catatan publik yang diedit",
    publik: true,
    kasus: "edit note menjadi publik",
    index: 2,
  },
  {
    judul: `Edit Tanpa Kategori ${Date.now() + 2} Playwright`,
    kategori: "",
    tanggal: "2026-06-01",
    isi: "Isi catatan tanpa kategori setelah edit",
    publik: false,
    kasus: "edit tanpa mengisi kategori",
    index: 3,
  },
  {
    judul: `Edit Tanpa Tanggal ${Date.now() + 3} Playwright`,
    kategori: "RPL",
    tanggal: "",
    isi: "Isi catatan tanpa tanggal setelah edit",
    publik: false,
    kasus: "edit tanpa mengisi tanggal",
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
} of validEdits) {
  test(`Edit note berhasil - case ${index} (${kasus})`, async ({ page }) => {
    await login(page);
    const judulAwal = `Draft Edit Case ${index} ${Date.now()} Playwright`;
    await createAndOpenNoteEditor(page, judulAwal);

    await page.locator("#note-title").fill(judul);

    if (kategori) {
      await page.locator("#note-category").selectOption(kategori);
    }

    if (tanggal) {
      await page.locator("#note-date").fill(tanggal);
    } else {
      await page.locator("#note-date").fill("");
    }

    await page.locator("#note-content").fill(isi);

    const publicCheckbox = page.locator("#note-public");
    const isChecked = await publicCheckbox.isChecked();
    if (publik && !isChecked) {
      await publicCheckbox.check();
    } else if (!publik && isChecked) {
      await publicCheckbox.uncheck();
    }

    await page.locator("#save-btn").click();

    await expect(page.locator("#notes-container")).toBeVisible({
      timeout: 15000,
    });

    await expect(
      page.locator(".note-card-title", { hasText: judul }).first(),
    ).toBeVisible({ timeout: 10000 });
  });
}

const invalidEdits = [
  {
    judul: "a".repeat(150),
    kategori: "Basis Data",
    tanggal: "2026-06-01",
    isi: "tes playwright judul > 100 karakter",
    publik: false,
    kasus: "judul melebihi 100 karakter",
  },
  {
    judul: "",
    kategori: "",
    tanggal: "",
    isi: "",
    publik: false,
    kasus: "semua field dikosongkan",
  },
  {
    judul: "",
    kategori: "Basis Data",
    tanggal: "2026-06-01",
    isi: "Isi catatan playwright test",
    publik: false,
    kasus: "judul dikosongkan",
  },
  {
    judul: "   ",
    kategori: "Basis Data",
    tanggal: "2026-06-01",
    isi: "Isi catatan playwright test",
    publik: false,
    kasus: "judul hanya spasi",
  },
  {
    judul: "<script>alert(1)</script>",
    kategori: "Basis Data",
    tanggal: "2026-06-01",
    isi: "Isi catatan playwright test",
    publik: false,
    kasus: "XSS injection di judul",
  },
  {
    judul: "Catatan Edit Playwright",
    kategori: "Basis Data",
    tanggal: "2026-06-01",
    isi: "",
    publik: false,
    kasus: "isi catatan dikosongkan",
  },
];

invalidEdits.forEach(
  ({ judul, kategori, tanggal, isi, publik, kasus }, index) => {
    test(`Edit note gagal - case ${index + 1} (${kasus})`, async ({ page }) => {
      await login(page);
      const judulAwal = `Draft Invalid Case ${index + 1} ${Date.now()} Playwright`;
      await createAndOpenNoteEditor(page, judulAwal);

      await page.locator("#note-title").fill(judul);

      if (kategori) {
        await page.locator("#note-category").selectOption(kategori);
      }

      if (tanggal) {
        await page.locator("#note-date").fill(tanggal);
      } else {
        await page.locator("#note-date").fill("");
      }

      await page.locator("#note-content").fill(isi);

      const publicCheckbox = page.locator("#note-public");
      const isChecked = await publicCheckbox.isChecked();
      if (publik && !isChecked) {
        await publicCheckbox.check();
      } else if (!publik && isChecked) {
        await publicCheckbox.uncheck();
      }

      await page.locator("#save-btn").click();
      await page.waitForTimeout(2000);

      const formVisible = await page.locator("#note-form").isVisible();
      const dashboardVisible = await page
        .locator("#notes-container")
        .isVisible();

      if (!formVisible && dashboardVisible) {
        console.warn(
          `BUG!!! Case "${kasus}": input invalid berhasil disimpan, validasi tidak berjalan.`,
        );
      }

      await expect(page.locator("#note-form")).toBeVisible();

      await expect(page.locator("#notes-container")).not.toBeVisible();
    });
  },
);
