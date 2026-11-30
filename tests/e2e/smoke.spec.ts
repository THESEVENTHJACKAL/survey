import { expect, test } from "@playwright/test";

test("visitor can understand the platform and browse ideas", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("perfect app");

  await page.getByRole("link", { name: "Explore Ideas" }).first().click();
  await expect(page).toHaveURL(/\/explore/);
  await expect(page.getByRole("heading", { name: "Explore ideas" })).toBeVisible({ timeout: 15_000 });
});

test("explore filters are submitted through the URL", async ({ page }) => {
  await page.goto("/explore");
  await page.getByLabel("Search").fill("study");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page).toHaveURL(/q=study/);
});

test("submission wizard validates and completes all five steps", async ({ page }) => {
  const categoryId = "11111111-1111-4111-8111-111111111111";
  await page.route("**/api/v1/categories", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ data: [{ id: categoryId, name: "Education" }] }),
    }),
  );
  await page.route("**/api/v1/ideas", (route) =>
    route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({ data: { id: categoryId, status: "pending_review" } }),
    }),
  );

  await page.goto("/submit");
  await expect(page.getByRole("heading", { name: "Basic information" })).toBeVisible();

  await page.getByLabel("App name").fill("StudyBuddy");
  await page.getByLabel(/Short summary/).fill("A focused study planner for university students.");
  await page.getByLabel("Category").selectOption(categoryId);
  await page.getByRole("button", { name: /Continue/ }).click();

  await expect(page.getByRole("heading", { name: "Problem and audience" })).toBeVisible();
  await page.getByLabel("What problem would this app solve?").fill(
    "Students struggle to plan revision across several courses at once.",
  );
  await page.getByLabel("Who would benefit most?").fill("Undergraduates balancing several modules.");
  await page.getByRole("button", { name: /Continue/ }).click();

  await expect(page.getByRole("heading", { name: "Features and differentiation" })).toBeVisible();
  await page.getByLabel(/Key features/).fill("Revision planner, Shared timetable");
  await page.getByLabel("What makes it different?").fill("It adapts the plan as deadlines change.");
  await page.getByRole("button", { name: /Continue/ }).click();

  await expect(page.getByRole("heading", { name: "Platform and experience" })).toBeVisible();
  await page.getByLabel("Intended platform").selectOption("web");
  await page.getByLabel("Preferred experience").selectOption("simple");
  await page.getByRole("button", { name: /Continue/ }).click();

  await expect(page.getByRole("heading", { name: "Review and submit" })).toBeVisible();
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByText("Confirm the submission guidelines before sending.")).toBeVisible();

  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByText("Submitted for review")).toBeVisible();
});

test("legal pages render for visitors", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("heading", { name: "Privacy Policy" })).toBeVisible();
  await page.goto("/terms");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("invalid idea and poll ids show a not-found page", async ({ page }) => {
  await page.goto("/ideas/not-a-uuid");
  await expect(page.getByRole("heading", { name: "We couldn't find that page" })).toBeVisible();
  await page.goto("/polls/not-a-uuid");
  await expect(page.getByRole("heading", { name: "We couldn't find that page" })).toBeVisible();
});
