// One archive page for all reports, plus one per submission format.
import formats from "./formats.json" with { type: "json" };
export default [{ slug: "", name: "All formats" }, ...formats];
