/** Ignores case, accents and full-width letters, which are awkward to type on a phone. */
const simplify = (text: string) =>
  text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim();

/** Keeps the items whose name contains the query. An empty query keeps everything. */
export function searchByName<T extends { name: string }>(items: T[], query: string): T[] {
  const wanted = simplify(query);
  return items.filter(({ name }) => simplify(name).includes(wanted));
}
