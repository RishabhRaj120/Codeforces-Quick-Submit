# CF Quick Submit

A lightweight Chrome extension (Manifest V3) that automatically fills the Codeforces problem code on submit pages from the last problem you viewed.

## What It Does
- Automatically remembers the problem when you open a Codeforces problem page (`/problemset/problem/...`, `/contest/.../problem/...`, `/gym/.../problem/...`, `/group/.../contest/.../problem/...`).
- Works across tabs and on Codeforces mirror subdomains (`*.codeforces.com`).
- Automatically fills the text field on `/problemset/submit` (`submittedProblemCode`) and selects the matching option in the dropdown on Contest, Gym, and Group submit pages (`submittedProblemIndex`).
- Never overwrites a problem code you manually typed or changed.
- Shows a small `Autofilled` indicator next to the field when filled automatically.
- Includes a clean popup (light & dark mode) with an on/off toggle, last detected problem badge, direct **Go to Submit** button, and **Clear** button.

## Privacy
All state is stored locally in `chrome.storage.local`. Zero data is collected, tracked, or sent anywhere. See [PRIVACY.md](PRIVACY.md).

## Development & Tests
No build step or external dependencies required.

```bash
node --test tests/core.test.js
```

To test locally in Chrome:
1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** and select the `extension` folder
