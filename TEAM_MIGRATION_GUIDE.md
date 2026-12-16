# Unified Framework Migration Guide (For All Collaborators)

All 5 team members share **one** root project (`package.json`, `cucumber.js`, `runner.js`, `hooks/`, `utils/`, `pages/BasePage.js`).

## How Each Collaborator Adds Their Module
1. **Place your files into your subfolder:**
   - Feature files → `features/<your_name>/*.feature`
   - Step definitions → `stepDefinitions/<your_name>/*.js`
   - Page objects → `pages/<your_name>/*.js` (extend `require('../BasePage')`)
   - Test data (`.xlsx`, `.json`, `.csv`) → `data/<your_name>/`
2. **Register your Page Objects in `hooks/hooks.js`** (`Before` hook).
3. **Add your profile in `cucumber.js`:**
   ```js
   mehak: { ...common, paths: ['features/mehak/**/*.feature'] },
   pratiksha: { ...common, paths: ['features/pratiksha/**/*.feature'] },
   rushikesh: { ...common, paths: ['features/rushikesh/**/*.feature'] },
   snehlata: { ...common, paths: ['features/snehlata/**/*.feature'] }
   ```
4. **Commit & push on your own branch** (`git checkout -b <your_name>`), then open a PR to `main`.
