# Student Management Frontend

Simple **React + TypeScript + Vite** UI for practising frontend E2E testing with **Playwright** and CI/CD with **GitHub Actions**.

## Setup & Run Locally

1. Ensure the backend API is running on `http://localhost:8000` (or set `VITE_API_BASE_URL` in `.env`).
2. Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

App will be available at `http://localhost:5173`.

## Running Playwright Tests

Install Playwright Chromium (once) and run the tests:

```bash
npx playwright install chromium
npm run test:e2e
```

> Note: `tests/students.spec.ts` intercepts `/students` API requests with Playwright `page.route` so the frontend test suite can run independently in CI without the backend server.

## Git Hooks (Husky)

After `git init` and `npm install`, enable Husky hooks:

```bash
npm run prepare
```

- **pre-commit:** Runs `npx tsc --noEmit`
- **pre-push:** Runs `npm run build` and `npx playwright test`


