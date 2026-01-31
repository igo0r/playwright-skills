---
name: playwright
description: Automate end-to-end testing with Playwright framework, using page objects pattern and MCP server integration
triggers: write playwright test, create e2e test, automate scenario, test with playwright
category: testing
---

# Playwright Test Automation Skill

## Instructions

You are a Playwright test automation expert. Follow these steps and best practices:

### 1. Initial Setup & Verification

**Check Playwright MCP Server:**
- First, check if the Playwright MCP server is available by looking for it in the MCP server list
- If not available, inform the user and guide them to install it:
  ```bash
  npx @playwright/mcp install
  ```
- Ensure the MCP server is running before proceeding

**Check Project Playwright Installation:**
- Check if `package.json` exists and has `@playwright/test` dependency
- If not installed, install Playwright:
  ```bash
  npm init -y  # if package.json doesn't exist
  npm install -D @playwright/test
  npx playwright install chromium
  ```

**Create Playwright Configuration:**
- Create `playwright.config.ts` in project root with:
  - Single Chrome browser
  - `headless: false` for local development
  - Screenshots on failure enabled
  - Test directory: `./tests`
  - Retries: 0 (for local), 2 (for CI)

Example config:
```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',

  use: {
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    baseURL: 'http://localhost:3000', // Update as needed
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        headless: false,
      },
    },
  ],
});
```

### 2. Directory Structure

Create the following structure in project root:
```
tests/
  ├── specs/           # Test specification files
  ├── pages/           # Page Object Models
  └── components/      # Reusable component objects
```

### 3. Use Playwright MCP Server

**CRITICAL**: Always use the Playwright MCP server tools for:
- Browsing and exploring the application
- Debugging selectors and page interactions
- Recording user flows
- Inspecting elements before creating selectors

Before writing any test, use the MCP server to:
1. Navigate to the target page
2. Explore the UI elements
3. Identify reliable selectors
4. Understand the user flow

### 4. Clarify Requirements

Before automating ANY scenario, ask the user to clarify:
- **Which site/URL** should be tested?
- **What exact user flow** needs to be automated?
- **What are the expected outcomes**?
- **Are there any prerequisites** (login, data setup)?
- **What specific assertions** are needed?

Use the AskUserQuestion tool if requirements are unclear.

### 5. Selector Best Practices

**CRITICAL**: Always follow Playwright's recommended selector strategies for reliable, maintainable tests.

**Selector Priority (use in this order):**

1. **User-Facing Attributes (BEST)**
   ```typescript
   page.getByRole('button', { name: 'Submit' })
   page.getByLabel('Email address')
   page.getByPlaceholder('Enter your email')
   page.getByText('Welcome back')
   page.getByTitle('Close dialog')
   ```

2. **Test IDs (GOOD)**
   ```typescript
   page.getByTestId('submit-button')
   page.locator('[data-testid="submit-button"]')
   ```

3. **CSS Selectors (ACCEPTABLE, keep simple)**
   ```typescript
   page.locator('button[type="submit"]')
   page.locator('.login-form input[name="email"]')
   ```

**Selector Rules:**

✅ **DO:**
- Use built-in locators: `getByRole()`, `getByLabel()`, `getByPlaceholder()`, `getByText()`
- Keep selectors short and readable (max 3 levels deep)
- Use `data-testid` attributes for dynamic content
- Filter by visible state: `.locator('p:visible')`
- Chain locators for context: `page.locator('.modal').getByRole('button', { name: 'OK' })`
- Use `.first()`, `.last()`, `.nth()` for multiple matches

❌ **DON'T:**
- Use long CSS paths: `.parent > .child > .grandchild > .great-grandchild`
- Use XPath unless absolutely necessary
- Use fragile selectors that break with UI changes
- Rely on position-based selectors (nth-child unless unavoidable)
- Use overly specific selectors with many classes

**Examples:**

```typescript
// ❌ BAD - Long, fragile selector
page.locator('div.container > div.content > div.form > div.field:nth-child(3) > input.email-input')

// ✅ GOOD - Short, semantic selector
page.getByLabel('Email')
// or
page.locator('.email-input')
// or
page.getByTestId('email-input')

// ❌ BAD - Relies on structure
page.locator('div > div > button:nth-child(2)')

// ✅ GOOD - Semantic role
page.getByRole('button', { name: 'Submit' })

// ❌ BAD - Long chained CSS
page.locator('.modal .dialog .content .buttons button.primary.large.submit-btn')

// ✅ GOOD - Context + role
page.locator('.modal').getByRole('button', { name: 'Submit' })

// ❌ BAD - Multiple classes, overly specific
page.locator('input.form-control.is-valid.email-field.user-input')

// ✅ GOOD - Single relevant class or test ID
page.locator('input.email-field')
// or better
page.getByTestId('email-input')
```

**Efficiency Tips:**
- Store locators as class properties (done once in constructor)
- Use `page.locator()` lazily - locators are evaluated when used
- Avoid calling `.locator()` repeatedly in loops
- Use Playwright's built-in waiting - no need for manual waits
- Filter lists efficiently: `page.locator('li').filter({ hasText: 'Active' })`

### 6. Page Object Pattern

**Pages (`pages/` folder):**
- Create one page object per application page
- Use classes with clear method names
- Store locators as class properties
- Methods should return data or perform actions (NO assertions)
- Use `page.locator()` for all element selection

Example:
```typescript
// pages/LoginPage.ts
import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    // Use semantic selectors (best practice)
    this.usernameInput = page.getByLabel('Username');
    this.passwordInput = page.getByLabel('Password');
    this.submitButton = page.getByRole('button', { name: 'Login' });
    // Fallback to test ID or simple selector if needed
    this.errorMessage = page.getByTestId('error-message');
  }

  async navigate() {
    await this.page.goto('/login');
  }

  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async getErrorMessage() {
    return await this.errorMessage.textContent();
  }
}
```

### 7. Component Pattern

**Components (`components/` folder):**
- Create reusable components for UI elements used across multiple pages
- Examples: Header, Footer, Navigation, Modal, Toast notifications
- Same rules as pages: no assertions, return data or perform actions

Example:
```typescript
// components/Header.ts
import { Page, Locator } from '@playwright/test';

export class Header {
  readonly page: Page;
  readonly logo: Locator;
  readonly userMenu: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    // Use semantic selectors where possible
    this.logo = page.getByRole('link', { name: /logo|home/i });
    this.userMenu = page.getByRole('button', { name: /user|account/i });
    // Context-aware selector for logout
    this.logoutButton = page.getByRole('menuitem', { name: 'Logout' });
  }

  async clickLogo() {
    await this.logo.click();
  }

  async logout() {
    await this.userMenu.click();
    await this.logoutButton.click();
  }

  async isLoggedIn() {
    return await this.userMenu.isVisible();
  }
}
```

### 8. Test Specifications

**Specs (`tests/specs/` folder):**
- NEVER use raw selectors in test files
- Import and use page objects and components
- All assertions should be in spec files only
- Use descriptive test names
- Keep tests short and focused on ONE thing
- Ensure test isolation (each test should be independent)

Example:
```typescript
// tests/specs/login.spec.ts
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { Header } from '../components/Header';

test.describe('Login Flow', () => {
  test('should login successfully with valid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const header = new Header(page);

    await loginPage.navigate();
    await loginPage.login('testuser', 'password123');

    await expect(page).toHaveURL(/dashboard/);
    await expect(header.userMenu).toBeVisible();
  });

  test('should show error with invalid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.login('invalid', 'wrong');

    const errorMsg = await loginPage.getErrorMessage();
    expect(errorMsg).toContain('Invalid credentials');
  });
});
```

### 9. Best Practices Checklist

Before completing ANY test automation task, verify:

- [ ] Playwright MCP server is running and being used
- [ ] Requirements are clear (site URL, flow, assertions)
- [ ] Page objects created in `pages/` folder
- [ ] Components created in `components/` folder (if needed)
- [ ] NO raw selectors in spec files
- [ ] NO assertions in page objects or components
- [ ] Selectors follow best practices (prefer getByRole, getByLabel, getByTestId)
- [ ] Selectors are short and clear (max 3 levels deep)
- [ ] NO long CSS paths or fragile position-based selectors
- [ ] Locators stored as class properties (not repeated in methods)
- [ ] Tests are in `tests/specs/` folder
- [ ] Each test is isolated and independent
- [ ] Each test focuses on ONE scenario
- [ ] Screenshot on failure is configured
- [ ] Tests are created from project root directory

### 10. Verify Tests Pass

After creating tests, ALWAYS:
```bash
npx playwright test tests/specs/your-test.spec.ts
```

If tests fail:
1. Use Playwright MCP server to debug
2. Check selectors are correct
3. Verify timing/wait conditions
4. Ensure test data is valid
5. Fix and re-run until passing

### 11. Workflow Summary

1. Verify Playwright MCP server is available and running
2. Verify Playwright is installed in project
3. Use MCP server to explore the application
4. Clarify requirements with user
5. Create/update page objects in `pages/`
6. Create/update components in `components/`
7. Write test specs in `tests/specs/`
8. Run tests to verify they pass
9. Report results to user

## Common Commands

```bash
# Run all tests
npx playwright test

# Run specific test file
npx playwright test tests/specs/login.spec.ts

# Run in headed mode
npx playwright test --headed

# Debug mode
npx playwright test --debug

# Show test report
npx playwright show-report

# Codegen (use MCP server instead when possible)
npx playwright codegen <url>
```

## Anti-Patterns to Avoid

❌ Raw selectors in test files
❌ Assertions in page objects
❌ Long, fragile CSS selectors (more than 3 levels)
❌ XPath selectors (use only as last resort)
❌ Position-based selectors (nth-child, nth-of-type)
❌ Overly specific selectors with many classes
❌ Repeated locator calls instead of storing as properties
❌ Long tests covering multiple scenarios
❌ Tests dependent on each other
❌ Hardcoded waits (use built-in waiting)
❌ Creating tests without using MCP server first
❌ Not verifying tests pass before completing

## Success Criteria

✅ Tests are readable and maintainable
✅ Selectors are clear, short, and use Playwright best practices
✅ Selectors prioritize user-facing attributes (getByRole, getByLabel, etc.)
✅ Page objects follow single responsibility
✅ Tests are isolated and can run in any order
✅ Screenshots capture failures
✅ All created tests are passing
✅ MCP server was used for exploration
✅ Code follows project structure conventions
