# Worksheet quality and indexing cleanup

1. Audit every active canonical worksheet page. Treat a page as weak when it lacks a usable extracted PDF question or lacks topic-specific objectives, parent guidance, and FAQs. Group weak pages by grade, subject, and topic with counts.
2. Create one shared quality classifier used by worksheet metadata, rendered React pages, generated static HTML, and sitemap generation. Weak canonical pages become `noindex, follow` and leave the sitemap. Legacy numeric worksheet URLs stay `noindex, follow`.
3. Complete topic-specific content for every active topic, prioritizing the largest collections. Include unique learning objectives, parent guidance, and FAQs on topic pages and their worksheet pages, without em dashes or en dashes.
4. Strengthen internal linking in both rendered pages and initial HTML: topic to worksheet, worksheet to its topic, related topics, and the next numbered worksheet in the same series.
5. Regenerate and inspect the sitemap and generated HTML, run the available checks, and report exact indexable and noindexed counts plus every rewritten topic.
6. For practice.wizkidshub.com, apply equivalent initial-content and sitemap fixes if it belongs to this project. Otherwise identify the separate project access needed and leave that item explicitly blocked.

## Technical notes

- Reuse the existing build-time HTML generator and static sitemap workflow.
- Keep routing, ads.txt, existing metadata repairs, and legacy numeric-page behavior unchanged.
- Do not remove worksheets or hide them from visitors. This changes search indexing directives only.
- Verify counts against the live content data and inspect generated source HTML, not only rendered pages.
