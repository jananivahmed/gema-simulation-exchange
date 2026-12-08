// Eleventy configuration for the GEMA Simulation website.
// Editors normally never need to change this file. See README.md.
import fs from "node:fs";
import path from "node:path";
import { HtmlBasePlugin } from "@11ty/eleventy";
import { worldMapHtml, reportsByCountry, countryName, checkReportPlace } from "./lib/worldmap.js";

const site = JSON.parse(fs.readFileSync("src/_data/site.json", "utf8"));
const formats = JSON.parse(fs.readFileSync("src/_data/formats.json", "utf8"));

export default function (eleventyConfig) {
  // Sample reports are only built while previewMode is true in src/_data/site.json.
  if (!site.previewMode) {
    eleventyConfig.ignores.add("src/reports/samples/**");
  }

  // Site links are written as /in-practice/ etc. When the site lives in a sub-folder
  // (GitHub Pages: /gema-simulation-exchange/), PATH_PREFIX adds that folder to every link.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Feed entries: turn site links into full addresses so they work in feed readers.
  eleventyConfig.addFilter("absoluteLinks", (html = "", base = "") =>
    base ? String(html).replace(/(href|src)="\/(?!\/)/g, `$1="${base}/`) : html
  );

  eleventyConfig.addGlobalData("buildTime", new Date().toISOString());
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/images": "images" });

  // All practice reports, newest first. Drafts (draft: true) are left out.
  eleventyConfig.addCollection("reports", (api) =>
    api
      .getFilteredByGlob("src/reports/**/*.md")
      .filter((item) => !item.data.draft)
      .sort((a, b) => b.date - a.date)
  );

  // Validate that every report uses one of the three formats.
  eleventyConfig.addCollection("reportsChecked", (api) => {
    const slugs = formats.map((f) => f.slug);
    for (const item of api.getFilteredByGlob("src/reports/**/*.md")) {
      if (!slugs.includes(item.data.format)) {
        throw new Error(
          `${item.inputPath}: "format" must be one of ${slugs.join(", ")} (found "${item.data.format}")`
        );
      }
      checkReportPlace(item);
    }
    return [];
  });

  // World map: {% worldMap collections.reports %} draws the map; reportsByCountry feeds the list under it.
  eleventyConfig.addShortcode("worldMap", (reports) => worldMapHtml(reports));
  eleventyConfig.addFilter("reportsByCountry", (reports) => reportsByCountry(reports));
  eleventyConfig.addFilter("countryName", (code) => countryName(code));

  // "Ama K. Mensah" -> "AM": first and last initials, for member monograms.
  eleventyConfig.addFilter("initials", (name = "") => {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "";
    const first = parts[0][0], last = parts.length > 1 ? parts.at(-1)[0] : "";
    return (first + last).toUpperCase();
  });
  eleventyConfig.addFilter("head", (items, n) => (items || []).slice(0, n));
  eleventyConfig.addFilter("byFormat", (items, slug) =>
    (items || []).filter((item) => item.data.format === slug)
  );
  eleventyConfig.addFilter("formatInfo", (slug) => formats.find((f) => f.slug === slug) || {});

  const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  eleventyConfig.addFilter("readableDate", (d) => {
    const date = new Date(d);
    return `${date.getUTCDate()} ${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
  });
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));

  eleventyConfig.addFilter("authorNames", (authors = []) => {
    const names = authors.map((a) => a.name);
    if (names.length < 3) return names.join(" and ");
    return names.slice(0, -1).join(", ") + ", and " + names.at(-1);
  });

  // Figure shortcode for reports:
  // {% figure "my-report/photo.jpg", "Alt text", "Caption", "side" %}
  // Image paths are relative to src/images/reports/. Layout: "side" (default) or "wide".
  eleventyConfig.addShortcode("figure", (src, alt, caption = "", layout = "side") => {
    const url = src.startsWith("/") ? src : `/images/reports/${src}`;
    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    if (!alt) throw new Error(`figure "${src}" needs alt text describing the image`);
    return `<figure class="fig fig--${layout}"><img src="${url}" alt="${esc(alt)}" loading="lazy">${
      caption ? `<figcaption>${caption}</figcaption>` : ""
    }</figure>`;
  });

  // Optional: RELATIVE_LINKS=1 rewrites site links as relative file paths
  // (used only to build a preview that can be opened without a web server).
  if (process.env.RELATIVE_LINKS) {
    eleventyConfig.addTransform("relative-links", function (content) {
      if (!this.page.outputPath || !this.page.outputPath.endsWith(".html")) return content;
      const from = path.posix.dirname(this.page.url.endsWith("/") ? this.page.url + "index.html" : this.page.url);
      return content.replace(/(href|src)="(\/[^"#?]*)([#?][^"]*)?"/g, (m, attr, p, rest = "") => {
        if (p.startsWith("//")) return m;
        let target = p.endsWith("/") ? p + "index.html" : p;
        let rel = path.posix.relative(from, target) || "index.html";
        return `${attr}="${rel}${rest}"`;
      });
    });
  }

  return {
    pathPrefix: process.env.PATH_PREFIX || "/",
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
