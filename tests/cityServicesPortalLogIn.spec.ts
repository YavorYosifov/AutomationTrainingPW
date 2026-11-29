import {test, expect} from  '@playwright/test';

//Test 1
// Open the app and check the heading
test('Check app heading', async ({ page }) => {
  await page.goto('http://localhost:5173/');

  // Expect a heading to contain the text "City Services Login".
  await expect(page.locator('h1[data-testid="cs-login-title"]')).toHaveText(/City Services Login/);
});

//Test 2
test('Verify page title', async ({ page }) => {
  await page.goto('http://localhost:5173/login');

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle("City Services Portal");
});

//Test 3
//Navigate to the Login page
test('Successful login city services', async ({page}) => {
    await page.goto('http://localhost:5173/');

//Expect to see fill in the email and password fields and click the submit button
await page.locator('input[type="email"]').fill('john@example.com');
await page.locator('input[type="password"]').fill('password123');
await page.locator('button[type="submit"]').click();

//Expect the user to be redirected to the dashboard page  
  await expect(page).toHaveURL(/\/dashboard$/);

  //Expect that the Dashboard heading is visible
await expect(page.getByRole("heading", { name: "All Service Requests (502)" })).toBeVisible();
});

