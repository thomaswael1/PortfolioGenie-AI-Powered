# Part 5 File Guide — PortfolioGenie

This document explains the files for Part 5: the portfolio editor, three templates, and live preview. Paths are relative to the project root.

## How the data flows

1. `src/main.jsx` starts React, configures React Router, and loads the global styles.
2. `src/App.jsx` manages the editor, portfolio data, selected template, language, validation, local saving, and the full preview route. When configured, it also sends a save request to the backend.
3. The portfolio object is passed to `PortfolioPreview`, which selects a template through `templateRegistry.js`.
4. The template renders the portfolio. Shared components handle contact links, profile extras, social links, and project images.
5. Files under `src/services` implement validation, formatting, translation, sharing, and saving. `tests/portfolio.test.js` covers the most important rules.

## Main project files

| File | Purpose |
| --- | --- |
| `index.html` | Base HTML page, React mount point, initial document title, and metadata. |
| `package.json` | Project scripts and dependencies. Includes `npm run dev`, `npm run build`, and `npm test`. |
| `package-lock.json` | Locks dependency versions so installs stay consistent across the team. Do not edit manually; use npm. |
| `vite.config.js` | Configures Vite and its React plugin for development and production builds. |
| `.env.example` | Example backend save endpoint. Copy it to `.env.local`, set `VITE_PORTFOLIO_SAVE_URL`, and restart Vite. |
| `.gitignore` | Lists local and generated files that should not be committed to Git. |
| `README.md` | Setup instructions, routes, portfolio data shape, and backend integration notes. |
| `vercel.json` | SPA rewrite configuration for preview routes when deployed to Vercel. |
| `public/_redirects` | SPA rewrite rule for hosts that support the `_redirects` format, such as Netlify. |
| `public/.htaccess` | Apache rewrite rules so direct preview URLs load the single-page app. |

## React entry point and application

| File | Purpose |
| --- | --- |
| `src/main.jsx` | Creates the React root, wraps the app in `BrowserRouter`, and imports `styles.css`. |
| `src/App.jsx` | The application core. Manages portfolio data, template and language selection, the editor and live preview, translation, validation, local storage, backend saves, and `/preview/:templateId` routes. |
| `src/templateRegistry.js` | Registers the three template IDs (`editorial`, `studio`, and `grid`) and returns the default template for an unknown ID. |
| `src/styles.css` | Styles the editor, previews, templates, form controls, responsive layouts, and hover states. |

## Templates and preview components

| File | Purpose |
| --- | --- |
| `src/components/PortfolioPreview.jsx` | Shared template renderer used by the live preview and full-page preview. |
| `src/templates/TemplateOne.jsx` | Editorial template: a restrained layout for the introduction, projects, work history, skills, and contact details. |
| `src/templates/TemplateTwo.jsx` | Studio template: a more expressive layout with in-page navigation and portfolio sections. |
| `src/templates/TemplateThree.jsx` | Grid template: a modern grid layout for projects and the other portfolio sections. |
| `src/components/PortfolioCredentials.jsx` | Displays shared contact details such as phone and email. |
| `src/components/PortfolioEmailLink.jsx` | Creates an email link. Known email providers open their compose page where supported; other addresses use `mailto:`. |
| `src/components/WhatsAppLink.jsx` | Displays a WhatsApp link for the phone number in international format. |
| `src/components/PortfolioSocialLinks.jsx` | Displays social links that have both a platform name and a completed URL. |
| `src/components/PortfolioProfileExtras.jsx` | Displays the profile photo and résumé link in template locations that support them. |
| `src/components/ProjectImage.jsx` | Displays a project image and provides visual fallback content if the image cannot load. |
| `src/components/ProjectImageUploadField.jsx` | Project image upload control; converts the selected image into a value that can be saved with the project data. |
| `src/services/scrollToPortfolioContact.js` | Smooth-scroll behavior for Contact buttons and similar links. |

## Editor and input components

| File | Purpose |
| --- | --- |
| `src/components/ProfileExtrasEditor.jsx` | Profile photo and résumé upload fields, photo removal, and upload error messages. |
| `src/components/PortfolioExportPanel.jsx` | Export and backup panel for downloading a standalone HTML page, printing/saving as PDF, and exporting or importing JSON backups. |
| `src/components/CountryCodePicker.jsx` | Country selector with calling codes and country flags. |
| `src/components/CountryPhoneInput.jsx` | Formats the phone number display while preserving input appropriate to the selected country. |
| `src/data/defaultPortfolio.js` | Defines the initial Arabic and English data shapes and normalizes incomplete or older data into safe defaults. |

## Services and application logic

| File | Purpose |
| --- | --- |
| `src/services/validatePortfolio.js` | Validates required fields, email, phone, project and social URLs, uploaded assets, and the combined file size before saving or opening a preview. |
| `src/services/savePortfolio.js` | Sends a JSON `POST` to `VITE_PORTFOLIO_SAVE_URL` and handles unsuccessful server responses. |
| `src/services/profileUploads.js` | Validates image/PDF type and size, compresses images, and reads files as Data URLs for the portfolio data. |
| `src/services/phone.js` | Validates international phone numbers against the selected country and infers a country from a number. |
| `src/services/email.js` | Prepares the email address link and chooses a known provider's compose page when supported. |
| `src/services/translatePortfolio.js` | Translates supported text between Arabic and English, formats English names, and preserves fields such as skills and URLs that should not be translated. |
| `src/services/sharePortfolio.js` | Creates a shareable preview URL by encoding portfolio data in the URL fragment and reads that data when the link is opened. |
| `src/services/exportPortfolio.js` | Generates self-contained standalone HTML exports with escaped metadata and print styles, builds safe filenames, and serializes/parses JSON backups. |

## Tests and deployment assets

| File or folder | Purpose |
| --- | --- |
| `tests/portfolio.test.js` | Automated tests for required fields, phone/email/URL validation, images, storage size limits, share links, and the backend save request. Run with `npm test`. |
| `tests/exportPortfolio.test.js` | Automated tests for standalone HTML generation, XSS escaping, filename slugs, and JSON backup round-trip and validation. |
| `public/country-flags/*.svg` | Country flags used by the phone country picker. Filenames use country codes, such as `EG.svg` and `US.svg`. These are static assets, not React logic. |
| `dist/` | Production files generated by `npm run build`. Do not edit them directly; rebuild after changing source files. |
| `node_modules/` | Dependencies installed by npm. Do not edit manually or commit this folder. |

## Data shape and backend contract

`PortfolioPreview` accepts props in this form:

```jsx
<PortfolioPreview data={portfolio} templateId="editorial" language="en" />
```

The `data` object contains fields such as `name`, `title`, `email`, `phone`, `projects`, `experience`, `education`, `skills`, and `socialLinks`. The complete structure is documented in `README.md` and `src/data/defaultPortfolio.js`.

When `VITE_PORTFOLIO_SAVE_URL` is configured, the app sends:

```json
{
  "data": {},
  "templateId": "editorial",
  "language": "en"
}
```

The endpoint must accept a JSON `POST`, allow the frontend origin through CORS, and return a 2xx HTTP status when the save succeeds. Uploaded profile/project images and the résumé are included in `data` as Data URLs. The backend must accept those values or the team should agree on an alternative upload contract.
