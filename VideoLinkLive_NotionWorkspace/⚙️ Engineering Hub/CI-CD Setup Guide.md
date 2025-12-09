# CI/CD Setup Guide

## Automated Testing Pipeline for VideoLink Live

This guide provides a complete GitHub Actions CI/CD setup that runs all NestJS backend and React frontend Jest tests on every push and pull request.

---

## 1. Package.json Scripts Configuration

At the **root** of your monorepo, add or adjust these scripts in `package.json`:

### Option A: Separate Backend/Frontend Test Configs

```jsonc
{
  "scripts": {
    // Run everything (what CI will call)
    "test": "npm run test:backend && npm run test:frontend",

    // NestJS / backend tests (apps + services)
    "test:backend": "jest --config jest.backend.config.cjs",

    // React / frontend tests
    "test:frontend": "jest --config jest.frontend.config.cjs"
  }
}
```

### Option B: Single Jest Config with Projects

```jsonc
{
  "scripts": {
    "test": "jest",
    "test:backend": "jest --runInBand --selectProjects backend",
    "test:frontend": "jest --runInBand --selectProjects frontend"
  }
}
```

**Note:** Align this with whatever Jest configuration structure you're already using.

---

## 2. GitHub Actions Workflow File

Create this file in your repository:

**`.github/workflows/ci.yml`**

```yaml
name: CI

on:
  push:
    branches:
      - main
      - master
      - develop
      - feature/**
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest

    strategy:
      matrix:
        node-version: [20.x]

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Use Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'

      - name: Install dependencies
        run: |
          npm ci

      # Optional: type-check or lint (uncomment if you have these scripts)
      # - name: Run lint
      #   run: npm run lint

      # Run all Jest tests (Nest + React) via root script
      - name: Run tests
        run: npm test
```

---

## 3. Alternative: Separate Backend & Frontend Test Steps

For more explicit reporting and better visibility into which tests failed:

```yaml
      - name: Run backend tests (NestJS)
        run: npm run test:backend -- --runInBand

      - name: Run frontend tests (React)
        run: npm run test:frontend -- --runInBand
```

Replace the single `npm test` step with these two steps for granular feedback.

---

## 4. What This Workflow Does

✅ **Triggers on:**
- Any push to `main`, `master`, `develop`, or `feature/**` branches
- Any pull request

✅ **Executes:**
- Checks out repository code
- Sets up Node.js 20.x with npm caching
- Installs all dependencies via `npm ci` (clean install)
- Runs all Jest test suites (backend + frontend)
- Fails the build if any tests fail

---

## 5. Optional Enhancements

### A. Add Test Coverage Reports

```yaml
      - name: Run tests with coverage
        run: npm test -- --coverage

      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info
```

### B. Add Linting Step

```yaml
      - name: Run ESLint
        run: npm run lint

      - name: Run TypeScript type checking
        run: npm run type-check
```

### C. Matrix Testing (Multiple Node Versions)

```yaml
    strategy:
      matrix:
        node-version: [18.x, 20.x, 21.x]
```

This will run tests against multiple Node.js versions in parallel.

---

## 6. Yarn Alternative

If your project uses Yarn instead of npm:

```yaml
      - name: Use Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'yarn'

      - name: Install dependencies
        run: yarn install --frozen-lockfile

      - name: Run tests
        run: yarn test
```

---

## 7. Troubleshooting

### Tests Pass Locally But Fail in CI

**Common causes:**
- Environment variables not set in CI
- Database/external service dependencies
- Timezone differences
- Race conditions in async tests

**Solutions:**
- Add env vars in GitHub repo settings → Secrets
- Use Docker services in CI for databases
- Mock external API calls
- Use `--runInBand` to run tests serially

### Slow CI Builds

**Optimizations:**
- Enable npm/yarn caching (already included above)
- Split tests into parallel jobs
- Use `--onlyChanged` for monorepos
- Cache `node_modules` with actions/cache

---

## 8. Next Steps

1. Create the `.github/workflows/ci.yml` file
2. Configure your `package.json` test scripts
3. Push to GitHub and verify the workflow runs
4. Add branch protection rules requiring CI to pass
5. Configure status badges in your README

---

## Related Documentation

- [Jest Configuration](./Jest%20Configuration.md)
- [Testing Strategy](./BrightRoot%20Testing%20Strategy.md)
- [Deployment Pipeline](./Deployment%20Pipeline.md)
