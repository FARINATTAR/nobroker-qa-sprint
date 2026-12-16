# Unified Framework Migration Guide (For All Collaborators)

All 5 team members share **one** root project (`package.json`, `cucumber.js`, `runner.js`, `hooks/`, `utils/`, `pages/BasePage.js`).

## How Each Collaborator Adds Their Module
1. **Place your files directly in the shared root folders:**
   - Feature files → `features/<moduleName>.feature`
   - Step definitions → `stepDefinitions/<moduleName>Steps.js`
   - Page objects → `pages/<ModuleNamePage>.js` (extend `require('./BasePage')`)
   - Test data (`.xlsx`, `.json`, `.csv`) → `data/`
   - Manual docs / workbooks → `docs/<your_name>/`
2. **Register your Page Objects in `hooks/hooks.js`** (`Before` hook)—do **not** add a second `Before`/`After` or `setWorldConstructor`.
3. **Add your module profile in `cucumber.js`**.
4. **Commit & push on your own branch** (`git checkout -b <your_name>`), then open a PR to `main`.
