# Chrome Web Store Listing Kit — CF Quick Submit v1.0.0

Copy and paste these into the Chrome Web Store Developer Dashboard.

---

## Store Listing Tab

- **Name:** CF Quick Submit
- **Short Description** *(97 / 132 chars — matches `manifest.json`)*:
  > Automatically fills the Codeforces problem code on submit pages from the problem you just viewed.
- **Category:** Workflow & Planning *(or Developer Tools)*
- **Language:** English

### Detailed Description
```text
Stop manually typing or searching for problem codes every time you submit on Codeforces.

CF Quick Submit automatically remembers the last Codeforces problem you viewed and fills it in when you open a Submit page—whether you click Submit in the same tab or switch from another tab.

Features:
• Automatic problem detection on Problemset, Contest, Gym, and Group pages
• Works on both problemset text inputs (e.g., 1850C) and contest/gym/group dropdowns
• Supports codeforces.com and official mirror subdomains (*.codeforces.com)
• Safe by default: never overwrites a problem code you manually enter or select
• Subtle "Autofilled" badge so you can verify at a glance
• Clean popup with automatic light/dark mode, on/off toggle, direct "Go to Submit" button, and Clear action
• Zero setup, zero account required, 100% local

Privacy:
Everything stays in your browser using chrome.storage.local. No analytics, no ads, no tracking, and no data leaves your device.
```

### Graphic Assets (all inside `store-upload/`)
- **Store Icon:** `store-upload/icon128.png` (128×128 PNG, transparent padding)
- **Screenshot 1:** `store-upload/screenshot-1-autofill-1280x800.png` (1280×800, 24-bit RGB PNG, no alpha)
- **Screenshot 2:** `store-upload/screenshot-2-contest-1280x800.png` (1280×800, 24-bit RGB PNG, no alpha)
- **Small Promo Tile:** `store-upload/promo-small-440x280.png` (440×280, 24-bit RGB PNG, no alpha)

---

## Privacy Practices Tab

### Single Purpose Description
```text
Automatically remembers the last Codeforces problem viewed by the user and fills its problem code on Codeforces submit pages.
```

### Permission Justifications
- **`storage`**:
  ```text
  Used only to save the extension's enabled/disabled toggle and the most recently viewed Codeforces problem locally in chrome.storage.local so it can be autofilled on submit pages across tabs.
  ```
- **Host permissions / Content scripts (`https://codeforces.com/*`, `https://*.codeforces.com/*`)**:
  ```text
  Required so the content script can read the current problem code from Codeforces problem pages and autofill the problem code input or dropdown on Codeforces submit pages (including mirrors).
  ```

### Remote Code
- **Are you using remote code?** → **No**

### Data Usage Certification
- **Do you collect or use any user data?** → **No** (leave all data-collection boxes unchecked, and confirm the three certification checkboxes: no selling, no unrelated use, no creditworthiness/lending use).

### URLs (from your GitHub repo — make sure the repo is Public)
- **Homepage URL:** `https://github.com/RishabhRaj120/Codeforces-Quick-Submit`
- **Support URL:** `https://github.com/RishabhRaj120/Codeforces-Quick-Submit/issues`
- **Privacy Policy URL** *(after pushing `PRIVACY.md` to `main`)*: `https://github.com/RishabhRaj120/Codeforces-Quick-Submit/blob/main/PRIVACY.md`

---

## Package to Upload
- Upload: **`store-upload/cf-quick-submit-1.0.0.zip`**
- Contents inside zip: `manifest.json`, `src/`, `assets/` only (no tests, markdown, backup, or store-upload files).
