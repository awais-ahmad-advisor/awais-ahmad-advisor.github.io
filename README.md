# Awais Ahmad — advisory website

Owner: Awais Ahmad. Every account below must be in his name.

## How it works

- `content/*.json` — every word on the site. Edited through the admin panel.
- `assets/` — stylesheet and photos.
- `build.mjs` — turns the content into real pages (`/services/...`, `/assessments/...`, `/track-record/...`). No installs needed.
- `.github/workflows/deploy.yml` — rebuilds and publishes automatically after every save.
- `.pages.yml` — the admin panel's forms.

Each service, assessment and result gets its own address, title and link preview, so you can share any one of them on LinkedIn.

## Go live on your own free address (about 15 minutes, once)

1. Create a free GitHub account. Turn on two-factor sign-in (Settings > Password and authentication).
2. New repository named `awais-ahmad-advisor.github.io` (public). Click "uploading an existing file" and drag in everything in this folder, including the hidden `.pages.yml` file and `.github` folder. Commit.
   - If the upload skips the hidden `.github` folder: Add file > Create new file, name it `.github/workflows/deploy.yml`, and paste the contents of that file.
3. Settings > Pages > Build and deployment > Source: **GitHub Actions**.
4. Open the Actions tab and wait for the green tick (about one minute). The site is live at `https://awais-ahmad-advisor.github.io/`.
5. In the admin panel (below), Site settings > Site address: paste that address. This turns on the search sitemap and link previews.
6. Admin panel: pagescms.org → sign in with GitHub → choose the repository.

A custom domain can be added later under Settings > Pages > Custom domain, then update Site address.

## Three kinds of evidence — keep them separate

| Section | What goes there |
|---|---|
| Assessments | Consulting work you were commissioned to do |
| Operational track record | Results from jobs you held, before the practice. Never call these client work. |
| Client case studies | Paid advisory clients only, with their permission. The tab appears automatically when the first one is added. |

Rules for all of them: business-owner language, WHERE IT HURT / WHAT CHANGED / THE RESULT, no company, vendor or employee names, no internal figures, system names, file paths or IP addresses. State the limits.

## Routine changes (no code)

| Change | Where in admin |
|---|---|
| Add an assessment, result or client case | The matching section > add item |
| Add a service | Services > add item |
| Publish an article | Insights > add item. The Insights tab appears automatically. |
| Add email or a reply promise | Site settings |
| Change headline, FAQ, home sections | Home page / FAQ |

Changes go live about one minute after saving.

## Needs development

New page types or block designs, a booking calendar, a contact form service, CRM or payment integration, multiple languages, moving platforms.

## Ownership, backup and recovery

| Item | Owner | Where |
|---|---|---|
| Code, content, full history | Awais | GitHub repository |
| Hosting | Awais | GitHub Pages, same account |
| Admin panel | Awais | pagescms.org (a GitHub app with access to this repository; review under GitHub Settings > Applications) |
| Domain (later) | Awais | registrar of choice |

GitHub history is version control, not a full backup. Once a month: Code > Download ZIP, and keep it on your laptop and in a separate cloud drive. Restore: upload the ZIP to a new repository and repeat steps 3–6.

If Pages CMS ever stops working, edit the JSON files directly on GitHub. The site still rebuilds.

Roles: add an editor under Settings > Collaborators. Remove them when they leave.
