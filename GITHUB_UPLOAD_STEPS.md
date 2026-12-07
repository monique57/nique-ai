# Publish Nique to GitHub safely

## 1. Generate the folder

Extract `Nique_GitHub_Publishing_Kit.zip` first. In PowerShell in the extracted folder:

```powershell
py .\prepare_nique_github.py
```

The script reads your CURRENT application from `C:\Users\Asus_\nique_exam_fix` and research from `C:\Users\Asus_\nique_research_pack`. It creates `C:\Users\Asus_\nique_github_ready`; it does not edit your original project or copy `.env`.

If your folders have different names, supply `--app`, `--research`, and `--out` paths. If a destination already exists the script stops rather than overwriting it. For a new build choose a new `--out` folder (e.g. `--out "$env:USERPROFILE\nique_github_ready_v2"`).

## 2. Review before publishing

```powershell
cd "$env:USERPROFILE\nique_github_ready"
py .\tools\check_repo.py .
Get-ChildItem -Force
```

Inspect the `public/` contents and check that the app matches your tested local site. Run `node server.js` on your own computer (using an untracked `.env`) and test one fictional conversation, history, languages, PDF export, avatar/scroll and the offline demo.

Important: The package excludes the actual `.env`, personal academic report, raw response payloads, and backup archives by default. The data in `research/` is synthetic but should still be reviewed before public release. If you explicitly choose `--include-submission-docs`, the personal report and slides become public files unless your GitHub repository is private.

## 3. Create a GitHub repo

At github.com, create a **new empty repository** called `nique-ai`. Choose **Private** until you have inspected every file. Do not generate GitHub's initial README, gitignore, or license; your local project already contains a README and gitignore.

## 4. Push via Git for Windows

```powershell
cd "$env:USERPROFILE\nique_github_ready"
git init
git branch -M main
git add .
git status --short
git diff --cached --name-only
# VERIFY there is no .env, key, secret, raw private chat, or student ID before continuing.
git commit -m "Initial Nique AI project and reproducible pilot"
git remote add origin https://github.com/YOUR-USERNAME/nique-ai.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your own GitHub username. Git authentication is required. If Git reports no author identity, set your own with `git config --global user.name` and `git config --global user.email`.

If `git` is not installed, install Git for Windows or use GitHub Desktop. Don't put passwords or tokens into the repository.

## 5. How to submit to your lecturer

In the ZIP supplied with the publishing kit, `academic/private_submission` contains report and slides with student details. These are intentionally *outside* the public GitHub copy. Email/upload them separately alongside a link to your repository as required by your course. Check the university's actual deadline and email before sending.

## 6. Final research integrity checks

- AI-assisted qualitative review must **not** be called independent human evaluation.
- Do not claim the 25 studies have all undergone full-text review yet.
- Do not claim the synthetic pilot figures estimate real-world performance.
- Identify the exact Gemini model IDs and settings from your saved experiment logs.
- If blind human annotation remains unavailable, explicitly state that as a limitation.
- If the app differs from the working local copy, DO NOT publish until you investigate.

### Optional local server smoke test

With Nique running on `localhost:3000` in another PowerShell window:

```powershell
py .\tools\smoke_test.py
py .\tools\smoke_test.py --live
```

`--live` calls the Gemini API with a fictional dialogue. It can fail temporarily with HTTP 503 even when your server and credentials are configured correctly. Do not run it in GitHub Actions because no key should be stored there for this demo.
