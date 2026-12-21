import { expect, test } from "@playwright/test";

test("guest browses, signs in, buys with cash on delivery", async ({ page }) => {
  await page.goto("/products");
  await page.getByRole("link", { name: "Heavyweight Tee" }).first().click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: "Checkout" }).click();
  await page.waitForURL(/login/);
  await page.getByLabel("Email").fill("demo@nordlane.example");
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/checkout/);
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByRole("heading", { name: /your order is in/i })).toBeVisible();
});
