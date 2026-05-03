// @ts-check
import { test, expect } from "@playwright/test";

const validRegisters = [
  {
    nama: "John Doe",
    email: `jhondoe_${Date.now()}@kampus.ac.id`,
    password: "password123",
    index: 1,
  },
  {
    nama: "Jane Doe",
    email: `janedoe_${Date.now()}@kampus.ac.id`,
    password: "password123",
    index: 2,
  },
];

for (const { nama, email, password, index } of validRegisters) {
  test(`Register berhasil - user ${index}`, async ({ page }) => {
    await page.goto("https://kampusnote-api.budasuyasa.workers.dev/");

    await page.locator("button.auth-tab", { hasText: "Daftar" }).click(); //switch ke tab daftar

    const registerForm = page.locator("#register-form");
    await registerForm.getByLabel("Nama Lengkap").fill(nama);
    await registerForm.getByLabel("Email").fill(email);
    await registerForm.getByLabel("Password").fill(password);

    await registerForm.getByRole("button", { name: "Daftar Sekarang" }).click();

    await page.waitForTimeout(3000);

    await expect(page.locator("#login-form")).toBeVisible({ timeout: 15000 });
  });
}

const invalidRegisters = [
  {
    nama: "",
    email: "alice@kampus.ac.id",
    password: "password123",
    kasus: "email yg sudah terdaftar",
    index: 1,
  },
  {
    nama: "Test User",
    email: "coba",
    password: "password123",
    kasus: "format email salah",
    index: 2,
  },
  {
    nama: "123",
    email: "coba1@kampus.ac.id",
    password: "",
    kasus: "nama tidak valid (angka)",
    index: 3,
  },
  { nama: "", email: "", password: "", kasus: "semua kosong", index: 4 },
  {
    nama: "Test User",
    email: "coba2 @kampus.ac.id",
    password: "password123",
    kasus: "email mengandung spasi",
    index: 5,
  },
  {
    nama: "Test User",
    email: "coba3@kampus.ac.id",
    password: "12345678",
    kasus: "password terlalu pendek",
    index: 6,
  },
  {
    nama: "a".repeat(150),
    email: "coba4@kampus.ac.id",
    password: "12345678",
    kasus: "nama > 100 karakter",
    index: 7,
  },
  {
    nama: "Test User",
    email: "coba5@kampus.ac.id",
    password: "a".repeat(300),
    kasus: "password terlalu panjang",
    index: 8,
  },
  {
    nama: "Test User",
    email: "coba6@",
    password: "password123",
    kasus: "email tanpa domain",
    index: 9,
  },
  {
    nama: "Test User",
    email: "coba7!#$@kampus.ac.id",
    password: "password123",
    kasus: "email dengan karakter khusus",
    index: 10,
  },
  {
    nama: "   ",
    email: "coba8@kampus.ac.id",
    password: "password123",
    kasus: "nama hanya spasi",
    index: 11,
  },
  {
    nama: "Test User",
    email: "coba9@kampus.ac.id",
    password: "        ",
    kasus: "password hanya spasi",
    index: 12,
  },
  {
    nama: "<script>alert(1)</script>",
    email: "coba10@kampus.ac.id",
    password: "password123",
    kasus: "XSS injection di nama",
    index: 13,
  },
  {
    nama: "Test User",
    email: "COBA11@KAMPUS.AC.ID",
    password: "password123",
    kasus: "email huruf kapital semua",
    index: 14,
  },
  {
    nama: "Test User",
    email: "coba12@gmail.com",
    password: "password123",
    kasus: "domain email tidak sesuai",
    index: 15,
  },
];

invalidRegisters.forEach(({ nama, email, password, kasus }, index) => {
  test(`Register gagal - case ${index + 1} (${kasus})`, async ({ page }) => {
    await page.goto("https://kampusnote-api.budasuyasa.workers.dev/");

    await page.locator("button.auth-tab", { hasText: "Daftar" }).click();

    const registerForm = page.locator("#register-form");
    await registerForm.getByLabel("Nama Lengkap").fill(nama);
    await registerForm.getByLabel("Email").fill(email);
    await registerForm.getByLabel("Password").fill(password);

    await registerForm.getByRole("button", { name: "Daftar Sekarang" }).click();

    await page.waitForTimeout(3000);

    await expect(page.locator("#register-form")).toBeVisible();

    await expect(page.locator("#login-form")).not.toBeVisible();
  });
});
