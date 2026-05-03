// @ts-check
import { test, expect } from "@playwright/test";

// login dengan kredensial yang benar
const validUsers = [
  { email: "alice@kampus.ac.id", password: "password123" },
  { email: "bob@kampus.ac.id", password: "password123" },
  { email: "charlie@kampus.ac.id", password: "password123" },
  { email: "admin@kampus.ac.id", password: "password123" },
];

for (const { email, password } of validUsers) {
  test(`Login berhasil dengan ${email}`, async ({ page }) => {
    await page.goto("https://kampusnote-api.budasuyasa.workers.dev/");

    const loginForm = page.locator("#login-form");
    await loginForm.getByLabel("Email").fill(email);
    await loginForm.getByLabel("Password").fill(password);
    await loginForm.getByRole("button", { name: "Masuk" }).click();

    await expect(page.getByText("Catatan Saya")).toBeVisible();
  });
}

// login dengan kredensial yang salah
const invalidUsers = [
  { email: "eggy@kampus.ac.id", password: "password123" }, //email tidak terdaftar
  { email: "bob@kampus.ac.id", password: "123" }, //password salah
  { email: "", password: "" }, //password dan email kosong
  { email: "admin@kampus.ac.id", password: "" }, //password kosong
  { email: "", password: "emailkosong" }, //email kosong
  { email: "bob @kampus.ac.id", password: "password123" }, //email berisi spasi
  { email: "BOB@kampus.ac.id", password: "password123" }, //email berisi kapital
  { email: "bobkampus.ac.id", password: "123" }, //email tanpa @
  { email: "<script>bob@kampus.ac.id</script>", password: "123" }, //XSS injection
];

invalidUsers.forEach(({ email, password }, index) => {
  test(`Login gagal - case ${index + 1}`, async ({ page }) => {
    await page.goto("https://kampusnote-api.budasuyasa.workers.dev/");

    const loginForm = page.locator("#login-form");
    await loginForm.getByLabel("Email").fill(email);
    await loginForm.getByLabel("Password").fill(password);
    await loginForm.getByRole("button", { name: "Masuk" }).click();

    await expect(page.getByText("Catatan Saya")).not.toBeVisible();
  });
});

// // login alice role user
// test("Login dengan kredensial benar - Alice (user)", async ({ page }) => {
//   await page.goto("https://kampusnote-api.budasuyasa.workers.dev/");

//   const loginForm = page.locator("#login-form");
//   await loginForm.getByLabel("Email").fill("alice@kampus.ac.id");
//   await loginForm.getByLabel("Password").fill("password123");
//   await loginForm.getByRole("button", { name: "Masuk" }).click();

//   await expect(page.getByText("Catatan Saya")).toBeVisible();
// });

// // login bob role user
// test("Login dengan kredensial benar - Bob (user)", async ({ page }) => {
//   await page.goto("https://kampusnote-api.budasuyasa.workers.dev/");

//   const loginForm = page.locator("#login-form");
//   await loginForm.getByLabel("Email").fill("bob@kampus.ac.id");
//   await loginForm.getByLabel("Password").fill("password123");
//   await loginForm.getByRole("button", { name: "Masuk" }).click();

//   await expect(page.getByText("Catatan Saya")).toBeVisible();
// });

// // login charlie role user
// test("Login dengan kredensial benar - Charlie (user)", async ({ page }) => {
//   await page.goto("https://kampusnote-api.budasuyasa.workers.dev/");

//   const loginForm = page.locator("#login-form");
//   await loginForm.getByLabel("Email").fill("charlie@kampus.ac.id");
//   await loginForm.getByLabel("Password").fill("password123");
//   await loginForm.getByRole("button", { name: "Masuk" }).click();

//   await expect(page.getByText("Catatan Saya")).toBeVisible();
// });

// // login admin role admin
// test("Login dengan kredensial benar - Admin (admin)", async ({ page }) => {
//   await page.goto("https://kampusnote-api.budasuyasa.workers.dev/");

//   const loginForm = page.locator("#login-form");
//   await loginForm.getByLabel("Email").fill("admin@kampus.ac.id");
//   await loginForm.getByLabel("Password").fill("password123");
//   await loginForm.getByRole("button", { name: "Masuk" }).click();

//   await expect(page.getByText("Catatan Saya")).toBeVisible();
// });
