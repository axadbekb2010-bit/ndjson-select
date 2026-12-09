/** Filter newline-delimited JSON records by nested field equality and project selected fields. */
export const run = ({ text, where, select }) => {
  if (typeof text !== "string") throw Error("text required");
  const get = (o, p) => {
    if (!Array.isArray(p) || p.some((k) => typeof k !== "string"))
      throw Error("Paths must be string arrays");
    for (const k of p) {
      if (o === null || typeof o !== "object" || !Object.hasOwn(o, k))
        return undefined;
      o = o[k];
    }
    return o;
  };
  return text.split(/\r?\n/).flatMap((line, i) => {
    if (!line.trim()) return [];
    let r;
    try {
      r = JSON.parse(line);
    } catch {
      throw Error("Invalid JSON at line " + (i + 1));
    }
    if (
      where &&
      JSON.stringify(get(r, where.path)) !== JSON.stringify(where.equals)
    )
      return [];
    if (select) {
      const out = Object.fromEntries(
        Object.entries(select).map(([k, p]) => [k, get(r, p) ?? null]),
      );
      return [out];
    }
    return [r];
  });
};
