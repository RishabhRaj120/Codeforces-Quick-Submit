# GitHub Setup Guide

This is the simplest path if you want to share CF Quick Submit without paying for the Chrome Web Store.

## 1. Create The Repository

1. Go to `https://github.com/new`.
2. Repository name: `cf-quick-submit`.
3. Description: `Autofill Codeforces problem codes on submit pages.`
4. Choose `Public`.
5. Do not add a README, license, or `.gitignore` on GitHub, because this project already has local files.
6. Click `Create repository`.

## 2. Upload From Your PC

If you use GitHub Desktop:

1. Open GitHub Desktop.
2. Choose `File` > `Add local repository`.
3. Pick this project folder.
4. Publish the repository to GitHub.

If you use Git in a terminal:

```powershell
git init
git add .
git commit -m "Initial CF Quick Submit release"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/cf-quick-submit.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

## 3. Create A Release

1. Open your GitHub repo page.
2. Click `Releases`.
3. Click `Create a new release`.
4. Tag: `v0.1.1`.
5. Title: `CF Quick Submit v0.1.1`.
6. Attach this ZIP:

   ```text
   dist/cf-quick-submit-0.1.1.zip
   ```

7. Release notes:

   ```text
   First public release.

   Install:
   1. Download and extract the ZIP.
   2. Open chrome://extensions.
   3. Enable Developer mode.
   4. Click Load unpacked.
   5. Select the extracted extension folder.
   ```

8. Click `Publish release`.

## 4. Share It

Send people the release link, not the raw repository ZIP.

The release link will look like this:

```text
https://github.com/YOUR_USERNAME/cf-quick-submit/releases/tag/v0.1.1
```

Users will still need Developer Mode because Chrome does not allow normal direct extension install from GitHub.
