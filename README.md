<div align="center">
  <img src="extension/assets/icon128.png" width="96" height="96" alt="CF Quick Submit logo">

  <h1>CF Quick Submit</h1>

  <p>
    A tiny Chrome extension that remembers the Codeforces problem you are viewing
    and fills the submit page problem code for you.
  </p>

  <p>
    <a href="#install-from-github">Install</a>
    |
    <a href="#how-it-works">How it works</a>
    |
    <a href="#privacy">Privacy</a>
    |
    <a href="#publish-options">Publish options</a>
  </p>

  <p>
    <img alt="Chrome Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white">
    <img alt="No tracking" src="https://img.shields.io/badge/Privacy-No%20tracking-16A34A?style=for-the-badge">
    <img alt="Codeforces helper" src="https://img.shields.io/badge/Codeforces-Helper-1F2937?style=for-the-badge">
  </p>

  <img src="docs/readme-hero.svg" alt="CF Quick Submit demo preview">
</div>

## Why This Exists

On Codeforces, jumping from a problem page to the submit page can leave you typing the problem code manually, like `1093A` or `2222D`. CF Quick Submit removes only that tiny repetitive step.

It is meant to be boring in the best way: open a problem, click submit, and the `Problem` box is already filled.

## Features

| Feature | Status |
| --- | --- |
| Detect problem pages from Codeforces contest, problemset, gym, and group URLs | Ready |
| Remember the last viewed problem locally | Ready |
| Autofill the submit page problem code | Ready |
| Add the code to Codeforces submit links as a backup | Ready |
| Generate or submit solution code | Not included |

## Install From GitHub

Chrome does not allow normal users to one-click install extensions directly from GitHub. The free GitHub method is manual, but it works.

1. Open the latest GitHub release.
2. Download `cf-quick-submit-0.1.1.zip`.
3. Extract the ZIP.
4. Open Chrome and go to `chrome://extensions`.
5. Turn on `Developer mode`.
6. Click `Load unpacked`.
7. Select the extracted `extension` folder.
8. Open a Codeforces problem page, click `Submit`, and the problem field should fill silently.

## Local Development Install

If you are testing from this project folder:

1. Open Chrome and go to `chrome://extensions`.
2. Turn on `Developer mode`.
3. Click `Load unpacked`.
4. Select this folder:

   ```text
   extension
   ```

5. After making changes, click the extension reload button in `chrome://extensions`, then refresh Codeforces.

## How It Works

```mermaid
flowchart LR
  A["Open Codeforces problem page"] --> B["Extension detects code, like 2222D"]
  B --> C["Code is saved in local Chrome storage"]
  C --> D["Open Codeforces submit page"]
  D --> E["Problem input is filled silently"]
```

## Privacy

CF Quick Submit stores only the last detected Codeforces problem code, title, URL, and timestamp in Chrome local extension storage.

It does not:

- send data to a server
- track browsing outside Codeforces
- read or submit solution code
- generate answers

See [PRIVACY.md](PRIVACY.md) for the short privacy policy.

## Publish Options

| Path | Cost | Best for |
| --- | --- | --- |
| GitHub release | Free | Personal use, friends, classmates, open-source sharing |
| Microsoft Edge Add-ons | Free | Public listing for Edge users |
| Chrome Web Store | One-time Google developer fee | Public Chrome listing with easy install and automatic updates |

## Package

Run this from the project folder:

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\package.ps1
```

The upload ZIP will be created in `dist`.

## Project Structure

```text
extension/
  manifest.json
  src/
    content.js
    core.js
    popup.html
    popup.css
    popup.js
  assets/
    icon16.png
    icon48.png
    icon128.png
tools/
  package.ps1
tests/
  core.test.js
docs/
  readme-hero.svg
```

## Contributing

Small improvements are welcome. Good first ideas:

- improve Codeforces page detection
- add Firefox support
- add screenshots
- improve the popup UI
- add more tests

## License

MIT
