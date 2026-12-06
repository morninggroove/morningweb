// With Cache Components, generateStaticParams must return at least one entry. An empty database
// (a fresh environment) gets a placeholder that renders the 404 page.
export const atLeastOne = (slugs: string[]) =>
  (slugs.length ? slugs : ["__none__"]).map((slug) => ({ slug }));
