# Portfolio templates and live preview

React 18 + Vite implementation of project part 5. The editor, three portfolio templates, preview route, and local draft persistence are included.

## Run locally

Requires Node.js 20.19 or newer (or 22.12+).

```bash
npm install
npm run dev
```

In Windows PowerShell, if script execution policy blocks `npm.ps1`, run the Windows command shim instead:

```powershell
npm.cmd install
npm.cmd run dev
```

Run `npm test` for the automated validation, upload, share-link, and backend-request checks. Use `npm run build` to create the production bundle. Direct preview routes require an SPA fallback on the hosting service. The repository includes Netlify (`public/_redirects`), Apache (`public/.htaccess`), and Vercel (`vercel.json`) rewrite rules for `/preview/:templateId`; configure an equivalent rewrite if using another host.

## Routes

- `/` — enter portfolio data and see a live preview beside the editor.
- `/preview/editorial`, `/preview/studio`, `/preview/grid` — full-page template preview with a template switcher.

## Integration contract

Import `PortfolioPreview` from `src/components/PortfolioPreview.jsx` and pass the shared portfolio object plus an optional template ID:

```jsx
<PortfolioPreview data={portfolio} templateId="editorial" language="ar" />
```

Available IDs are `editorial`, `studio`, and `grid`. Unknown IDs fall back to `editorial`. Templates are presentational components and receive the same `data` prop. The editor currently uses this contract:

```js
{
  name: "",
  title: "",
  bio: "",
  email: "",
  phone: "",
  location: "",
  availability: "",
  profileImageUrl: "",
  resumeUrl: "",
  skills: [],
  experience: [{ title: "", organization: "", period: "", description: "" }],
  education: [{ title: "", organization: "", period: "", description: "" }],
  projects: [{ title: "", description: "", role: "", year: "", color: "peach", url: "", imageUrl: "" }],
  socialLinks: [{ label: "", url: "" }]
}
```

Project links are required and validated as HTTP or HTTPS URLs. Project images are optional uploads and are stored in the portfolio object as compressed WebP data URLs. Add `socialLinks` entries with both a platform label and profile URL to display social profile links in the footer; the section itself is optional. External profile URLs are normalized to HTTP or HTTPS URLs before rendering.

The full-preview page includes a copyable share link. It encodes the portfolio data in the URL fragment, so the app server does not receive that payload; anyone with the link can read the included public portfolio information. Very long portfolios (over 6,000 encoded characters) cannot be shared this way. This is a portable preview link, not a hosted published site. Broken project-image URLs fall back to the template artwork. Page title, description, and Open Graph metadata update to the current portfolio in the running app; static social crawlers may need server-side rendering for a personalized link preview. Phone numbers must use an international format such as `+201012345678`; valid numbers link to `https://wa.me/` so they open WhatsApp. The format is checked, but registration with WhatsApp can only be confirmed after opening the link.

The profile photo is optional; the résumé is a required PDF upload. The photo and résumé appear in the template header where the layout supports them. Work experience and education are repeatable required sections shown in all three templates; each requires a title, organization, and period, while its description is optional. Their text is translated with the rest of the portfolio, while periods, URLs, and skills stay unchanged.

`language` accepts `"ar"` or `"en"` and defaults to Arabic. The editor starts with blank portfolio fields. Name, professional title, summary, email, phone, availability, résumé, project title/description/role/year/link, and at least one work experience and education entry are required. Each history entry needs a title, organization, and period; its description is optional. The profile photo, project image, location, skills, and social links are optional. A social link is valid only when both its label and URL are supplied. Empty optional sections are omitted from the templates. Editorial shows the professional summary in its introduction and displays My Skills only when skills exist; there is no fixed About Me block. Skills can be added one at a time with Enter or the Add button, and removed as chips; enter them in English, and they are always uppercased and kept unchanged when switching interface languages. Switching languages translates the name, title, summary, availability, location, and project/history text with the MyMemory translation API. English names are formatted in title case (each name begins with an uppercase letter, with the remaining letters lowercase). Email addresses, phone numbers, skills, years, URLs, and project colors are kept as entered. Translated results are saved as the current portfolio data and cached in memory for the reverse switch. The anonymous MyMemory API has a 5,000-character daily limit; portfolio text is sent to the external service for translation.

## Export and portable backups

From section `06` in the editor (or directly from the full-preview bar), users can:

- **Download HTML page**: renders the selected template into a single, self-contained `.html` file with embedded styles, escaped Open Graph metadata, RTL/LTR attributes, smooth anchor navigation, and embedded PDF résumé support—ready to deploy on static hosts.
- **Save as PDF / Print**: applies `@media print` layout rules that hide editor toolbars and preserve template colors and card pagination.
- **Export / Import JSON backup**: downloads a versioned `.json` draft file (even while incomplete) and restores it safely through `normalizePortfolio` and storage-budget validation.

## Save and backend connection

The Save button runs `validatePortfolio` before writing anything. If validation passes, it stores the current draft locally and sends a JSON `POST` request when `VITE_PORTFOLIO_SAVE_URL` is configured. Copy `.env.example` to `.env.local`, replace the URL with the backend endpoint, then restart Vite. The endpoint receives `{ data, templateId, language }`; it must allow the frontend origin through CORS and return a 2xx status on success. The résumé and uploaded images are data URLs inside `data`, so the backend must accept those values or adapt the upload contract to its file-storage service. Without the endpoint configured, Save only writes to this browser's local storage and reports that state. A successful POST currently means the server accepted the payload; server-generated IDs, authentication, update semantics, and persisted read-back depend on the integrating backend.

Image and PDF uploads have individual type and size validation in `src/services/profileUploads.js`. Their combined encoded content is limited to 1.8 million characters so local drafts stay within typical browser storage limits; save validation reports when the combined limit is exceeded. The encoded data is retained in the local draft. Share links have a separate 6,000-character limit and generally cannot carry uploaded files; use the backend's hosted portfolio URL if uploaded assets must be shared. When integrating with the other project parts, pass the active portfolio object to `PortfolioPreview`. `normalizePortfolio` provides safe defaults for missing or malformed fields. If the form or generator team chooses different field names, adapt them once before `PortfolioPreview` rather than changing every template. Saved editor data uses the versioned `portfolio-preview:v2` localStorage key; remove or rename it if the integrating application owns persistence.
