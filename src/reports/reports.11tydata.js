// Settings shared by every report in this folder (and its subfolders).
// Editors do not need to change this file.
import formats from "../_data/formats.json" with { type: "json" };
import site from "../_data/site.json" with { type: "json" };

const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

// "Ama K. Mensah" -> "Mensah AK". An author can override this with `cite:` in front matter.
function citeName(a) {
  if (a.cite) return a.cite;
  const parts = String(a.name).trim().split(/\s+/);
  const last = parts.pop();
  const initials = parts.map((p) => p.replace(/[^\p{L}]/gu, "").charAt(0).toUpperCase()).join("");
  return initials ? `${last} ${initials}` : last;
}

export default {
  layout: "layouts/report.njk",
  eleventyComputed: {
    // Permanent address: /in-practice/<file name>/. Drafts get no page.
    permalink: (data) => (data.draft ? false : `/in-practice/${data.page.fileSlug}/`),
    // The citation text before the web address. Set `citation:` in a report to replace it entirely.
    citationText: (data) => {
      if (data.citation) return data.citation;
      const authors = (data.authors || []).map(citeName).join(", ");
      const d = new Date(data.page.date);
      const fmt = formats.find((f) => f.slug === data.format);
      const series = site.publication + (fmt ? ` (${fmt.name})` : "");
      return `${authors}. ${data.title}. ${series}. ${d.getUTCFullYear()} ${months[d.getUTCMonth()]} ${d.getUTCDate()}.`;
    },
  },
};
