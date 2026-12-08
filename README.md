# GEMA Simulation Exchange website

The public website of the GEMA Simulation Working Group, **GEMA Simulation Exchange**. Its first section is
**GEMA Simulation in Practice**, a series of short, editorially reviewed reports
from emergency care educators.

The site is built with [Eleventy](https://www.11ty.dev/), a static site generator.
Each report is one Markdown file. Building the site turns those files into plain
HTML pages that any web host can serve. There is no database and no server code.

## What you need

- [Node.js](https://nodejs.org/) version 20 or newer.
- A text editor (VS Code, Sublime Text, or similar).

The first time, open a terminal in this folder and run:

```
npm install
```

## Preview the site

```
npm start
```

Open the address it prints (usually http://localhost:8080). The preview updates
whenever you save a file. Press `Ctrl+C` to stop it.

## Add a report

1. Create the file from the template:

   ```
   npm run new -- low-cost-chest-drain-trainer
   ```

   This creates `src/reports/low-cost-chest-drain-trainer.md` and an image folder
   `src/images/reports/low-cost-chest-drain-trainer/`. (You can also copy
   `templates/report-template.md` into `src/reports/` by hand.)

   The file name becomes the report’s permanent web address:
   `/in-practice/low-cost-chest-drain-trainer/`. Use lowercase words joined by
   hyphens, and do not rename the file once the report is published.

2. Fill in the details at the top of the file (between the `---` lines):

   | Field | What to enter |
   |---|---|
   | `title` | The report title, in quotes. |
   | `format` | `simulation-innovations`, `case-in-practice`, or `teaching-adaptations`. |
   | `date` | Publication date, `YYYY-MM-DD`. |
   | `country` | Two-letter country code where the work took place, such as `UG` or `PE`. Puts a pin on the homepage map. Leave empty to keep the report off the map. |
   | `place` | Optional town or region shown on the report page, such as `"Kampala"`. |
   | `coordinates` | Optional exact pin position, `[latitude, longitude]`. Without it the pin sits in the middle of the country. Needed only for very small countries; the build says so. |
   | `summary` | One or two sentences for the homepage and archive. |
   | `authors` | One `- name:` line per author, in citation order, each with an optional `affiliation:`. |
   | `draft` | `true` keeps the report off the site until you are ready. |

3. Replace the body text with the edited report. Use `##` for section headings
   and leave a blank line between paragraphs.

4. Save. The homepage, the **All formats** archive, and the archive for the
   report’s format update automatically, and so does the homepage map. You never need to edit layout files to
   add a report.

If `format` or `country` is misspelled, the build stops and tells you which file to fix.

### The world map

The homepage banner shows a world map with one pin per country, numbered with
how many reports come from there. Selecting a pin lists that country’s reports
under the map, and an “All reports by country” list below it gives the same
links for keyboard and screen-reader users. Each report page links back to its
country on the map.

The map is drawn when the site is built, from Natural Earth country outlines
(public domain, via the `world-atlas` package). It uses no map service, API key
or outside requests. Natural Earth follows one view of disputed borders, so it
is worth a quick check by the group before launch. The drawing code is in
`lib/worldmap.js`.

## Add an image and caption

1. Put the image in the report’s folder, for example
   `src/images/reports/low-cost-chest-drain-trainer/build-steps.jpg`.
   Use JPEG for photos and PNG or SVG for diagrams. Resize photos to about
   1600 pixels wide before adding them so pages load quickly.
2. In the report, put this line just before the paragraph the image explains:

   ```
   {% figure "low-cost-chest-drain-trainer/build-steps.jpg", "Alt text: what the image shows, for readers who cannot see it.", "Caption shown under the image." %}
   ```

On wide screens the figure sits beside that paragraph; on phones it appears in
line with the text. Add `"wide"` as a fourth value to show it at full text width.
Alt text is required. Captions can use simple HTML such as `<em>`;
Markdown is not processed inside captions.

## Check the suggested citation

Each report page ends with a suggested citation built from the authors, title,
format, and date, for example:

> Surname AB, Surname C. Title of the report. GEMA Simulation in Practice (Case in Practice). 2027 Jan 15. Available from: https://…/in-practice/file-name/

Open the report in the preview and check it:

- **Author names** are written as surname then initials, taken from the last
  word of each `name`. If that is wrong (for example a two-word surname, or a
  name order that differs), add `cite: "Surname AB"` under that author.
- **The whole citation** can be replaced with a `citation:` line in the report.
  The web address is always added after it.
- **The web address** comes from `url` in `src/_data/site.json`. Until that is
  set, the page shows the address it is being viewed at. Set it when the
  domain is chosen, for example `"url": "https://example.org"` (no slash at the end).

## Site settings

All in `src/_data/site.json`:

- `previewMode`: `true` shows the three sample reports, the preview banner,
  and placeholder notes. **Set it to `false` before the public launch.** The
  samples live in `src/reports/samples/`; you can also delete that folder.
- `submissions.email` or `submissions.formUrl`: leave both empty until
  submissions open; the Submit page then says that submissions have not opened
  yet. Fill in one of them to show the address or a link to the form.
- `url`: the site’s public address, used in citations and the news feed.
  **Set this before launch**: feed readers and email services need full addresses.
- `alerts.signupUrl` and `alerts.serviceName`: see “New-report alerts” below.
- `logo`: the logo shown in the header (`src/images/logos/gema-logo.webp`).
  Remove the `logo` entry to show the plain text name instead.

Working group members and the logos on the About page go in
`src/_data/about.json` (logo files in `src/images/logos/`). Each member has a
`name`, and optionally a `role`, `affiliation`, and `country`. The file starts
with placeholder entries marked `"placeholder": true`: replace their details and
delete that line. Placeholders are shown only while `previewMode` is `true`.

## New-report alerts

The site publishes a news feed of the 20 newest reports at `/feed.xml`. It
updates automatically on every build. Readers can follow it in any feed reader.

To offer **email** alerts, connect the feed to an email service that sends a
message when a new feed item appears (often called “RSS to email”):

1. Create an account for the group with the service, using a shared group
   address so the list does not belong to one person.
2. Point the service’s RSS-to-email feature at `https://<your-domain>/feed.xml`.
3. Copy the service’s public signup page address into `alerts.signupUrl` in
   `src/_data/site.json`, and its name into `alerts.serviceName`.

Until `signupUrl` is filled in, the site says email alerts are not available yet
and offers only the news feed. The site never collects email addresses itself.

## Future sections

The header links come from `src/_data/navigation.json`. The Funding Guide and
Case Bank are already listed there with `"live": false`. When one is ready, add
its pages (for example `src/funding/index.njk`) and set `"live": true`. The Case
Bank should be its own collection; it is separate from practice reports.

## Publish an update

1. Run `npm run build`. This writes the finished site to the `_site/` folder and
   stops with a message if anything is wrong.
2. Publish, depending on how the group hosts the site:
   - **Netlify, Cloudflare Pages, or similar (recommended):** connect the
     group’s Git repository once, with build command `npm run build` and output
     folder `_site`. After that, every change pushed to the main branch is
     published automatically.
   - **GitHub Pages:** the included `.github/workflows/deploy.yml` publishes on
     every push to `main` once Pages is set to “GitHub Actions” in the
     repository settings. Use a custom domain so the site is served from the
     root of the address.
   - **Any other web host:** upload the contents of `_site/`.

## Project layout

```
src/
  _data/            site settings, formats, navigation, about page data
  _includes/        page layouts (one reusable article template: layouts/report.njk)
  assets/           stylesheet and self-hosted fonts
  images/reports/   one folder of images per report
  reports/          one Markdown file per report
    samples/        design-preview samples (hidden when previewMode is false)
  in-practice/      archive and Submit pages
  index.njk         homepage
  about.njk         About page
lib/worldmap.js     draws the homepage world map
templates/          the report template
scripts/            the `npm run new` helper
```

## Design

The site uses a “printed journal” style: Libre Caslon Text for titles,
italic section headings and report text, and Libre Franklin for navigation and
labels. Reports are listed under thin colour bars (one colour per format), with
square buttons and ruled sections instead of rounded boxes. All styles are in
`src/assets/css/style.css`; colour variables at the top keep their Material 3
names (`--md-sys-color-*`).

Colours come from the group’s palette, assigned to Material 3 colour roles
at the top of the stylesheet (`--md-sys-color-*`, light and dark):

| Colour | Hex | Used for |
|---|---|---|
| Charcoal Blue | `#273E47` | Primary: text, buttons, links, homepage banner |
| Sand | `#D8C99B` | Chip and alert tints (lightened to `#EFE5C8`), banner kicker, dark-mode links |
| Golden Apricot | `#D8973C` | Banner button and step numbers, always with dark text |
| Burnt Caramel | `#BD632F` | Section headings and the active-tab line |
| Cherry Rose | `#A4243B` | “Sample” labels |

Contrast limits: Sand (1.6:1) and Golden Apricot (2.4:1) are too light for
text on the light background, so they are only used as fills behind dark text.
Burnt Caramel (4:1) is only used for headings of 24px or larger and for
indicator lines, where the accessibility minimum is 3:1.

Fonts: Libre Caslon Text and Libre Franklin (SIL Open Font License), stored in
`src/assets/fonts/` so the site makes no requests to outside services.
