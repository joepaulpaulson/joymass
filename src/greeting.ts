export type Greeting = { to: string; from: string; message: string };
export const empty = { to: "", from: "", message: "" };
export const limits = { to: 60, from: 60, message: 300 };
export function clean(g: Greeting) {
  const field = (raw: string, max: number) => {
    const value = raw.normalize().trim();
    return /[\u0000-\u0009\u000b-\u001f\u007f\ufffd\u202a-\u202e]/u.test(
      value,
    ) || [...value].length > max
      ? ""
      : value;
  };
  return {
    to: field(g.to, limits.to).replaceAll("\n", " "),
    from: field(g.from, limits.from).replaceAll("\n", " "),
    message: field(g.message, limits.message),
  };
}
export function read(url: URL) {
  const params = new URLSearchParams(
    url.hash.length > 1 ? url.hash.slice(1) : url.search,
  );
  if (params.has("v") && params.get("v") !== "1") return empty;
  function get(key: string) {
    return params.getAll(key).length === 1 ? params.get(key)! : "";
  }
  return clean({ to: get("to"), from: get("from"), message: get("message") });
}
export function link(g: Greeting, origin: string) {
  const { to, from, message } = clean(g);
  if (!to || !from || (!message && g.message.trim()))
    throw Error("Check both names and the length of your message.");
  const p = new URLSearchParams({ v: "1", to, from });
  if (message) p.set("message", message);
  const result = origin + "/#" + p;
  if (result.length > 1800)
    throw Error("Please shorten your message to fit the link.");
  return result;
}
