# Publishing To The Chrome Web Store

Chrome Web Store publishing requires a registered Chrome Web Store developer account and Google's one-time registration fee. If you do not want to pay that fee, use the GitHub/manual install option below.

## Free GitHub Option

You can publish the source code and ZIP on GitHub for free:

1. Create a public GitHub repository.
2. Upload the whole project folder.
3. Create a release named `v0.1.1`.
4. Attach `dist/cf-quick-submit-0.1.1.zip`.
5. In the release notes, tell users:

   ```text
   Download the ZIP, extract it, open chrome://extensions, enable Developer mode, click Load unpacked, and select the extracted extension folder.
   ```

Important limitation: normal Chrome on Windows and macOS does not support a free one-click install directly from GitHub. Users will need Developer Mode/manual install unless the extension is published through the Chrome Web Store or installed by an organization using enterprise policies.

## Before Uploading

1. Test the extension locally from `chrome://extensions`.
2. Run the package script:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\tools\package.ps1
   ```

3. Upload the ZIP from `dist`. The `manifest.json` file is already at the root of that ZIP.

## Chrome Web Store Listing Draft

Name: `CF Quick Submit`

Short description:

`Autofills the Codeforces problem code on submit pages from the problem you just viewed.`

Detailed description:

`CF Quick Submit remembers the Codeforces problem page you last opened and automatically fills the Problem field when you go to a Codeforces submit page. It is designed only to remove repetitive typing of problem codes like 1093A. It does not generate solution code, upload files, submit forms, or send data anywhere.`

Single purpose:

`Autofill the Codeforces submit form's problem code field from the user's current or last viewed Codeforces problem page.`

Privacy declaration:

`The extension stores only the last detected Codeforces problem code, title, URL, and timestamp in Chrome local storage. It does not collect, sell, transmit, or share user data.`

Suggested category: `Productivity`

## Upload Steps

1. Go to the Chrome Developer Dashboard.
2. Sign in with the Google account that will own the extension.
3. Choose `Add new item`.
4. Upload the generated ZIP file.
5. Complete the Store Listing, Privacy, Distribution, and Test Instructions tabs.
6. Submit for review.

## Update Later

Increase the `version` field in `extension/manifest.json`, rebuild the ZIP, upload the new package, and submit it for review again.

## Notes

- Keep permissions minimal. This extension only uses `storage` and a Codeforces content script.
- Do not add remotely hosted JavaScript. Manifest V3 store review can reject extensions that load remote code.
- If you add features that collect or transmit data later, update the privacy declaration before publishing.
