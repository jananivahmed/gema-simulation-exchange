---
# Copy this file into src/reports/ and rename it. The file name becomes the web address:
#   src/reports/low-cost-chest-drain-trainer.md  ->  /in-practice/low-cost-chest-drain-trainer/
# Use lowercase words separated by hyphens. Do not rename a file after it is published.

title: "Title of the report"

# One of: simulation-innovations, case-in-practice, teaching-adaptations
format: case-in-practice

# Publication date (YYYY-MM-DD). Reports are listed newest first.
date: 2027-01-15

# Where the work took place, shown as a pin on the homepage world map.
# Use the two-letter country code: UG = Uganda, PE = Peru, IN = India, GB = United Kingdom.
# Full list: https://www.iso.org/obp/ui/#search/code/  Leave empty to keep the report off the map.
country: ""

# Optional: a town or region shown on the report page, e.g. "Kampala".
# place: ""

# Optional: an exact pin position as [latitude, longitude]. Without it the pin sits
# in the middle of the country. Needed only for very small countries.
# coordinates: [0.35, 32.58]

# One or two sentences shown on the homepage and in the archive.
summary: "A short summary of what the report describes."

# One entry per author, in citation order. Affiliation is optional.
# Add `cite: "Surname AB"` to an author if the automatic citation name is wrong.
authors:
  - name: First Author
    affiliation: Department, Institution, Country
  - name: Second Author

# Optional: set to true to keep the report off the site while you work on it.
draft: false

# Optional: replace the automatic citation text (everything before "Available from").
# citation: "Author A. Title. GEMA Simulation in Practice. 2027 Jan 15."
---

Write the report here in Markdown. Use ## for section headings.

## Who the learners were

Paragraphs are separated by a blank line.

## Adding a figure

Put image files in src/images/reports/file-name-of-this-report/ and place the figure
just before the paragraph it explains. Remove the {# and #} around the line below to use it:

{# {% figure "file-name-of-this-report/photo.jpg", "Describe what the image shows for readers who cannot see it.", "Caption shown under the image." %} #}

Add "wide" as a fourth value to show a figure at full text width instead of beside the text.

## One lesson to share

End with the lesson you would pass on to another educator.
