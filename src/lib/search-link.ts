// The party page's state as the address's query, so a copied address opens the
// same search. Numbers are written in base 36 to keep the address short.
const BASE = 36;

const encode = (value: number) => value.toString(BASE);
const decode = (text: string) => parseInt(text, BASE);

const join = (codes: number[]) => codes.map(encode).join("-");

// A value the address leaves out says nothing: no numbers, no choices, a
// switch that is off, or the usual value.

/** One choice of several numbers, such as a student and a grade. */
export const linkCodes = (codes: number[] | undefined) =>
  (codes && join(codes)) || undefined;
export const readCodes = (text: string) => text.split("-").map(decode);

export const linkChoices = (choices: number[][]) =>
  choices.map(join).join(".") || undefined;
export const readChoices = (text: string | null) =>
  text?.split(".").map(readCodes) ?? [];

export const linkFlag = (on: boolean) => (on ? "1" : undefined);

export const linkUnless = (value: string | number, usual: string | number) =>
  value === usual ? undefined : String(value);

// The query this page wrote last, which it need not read back.
let written = "";
export const isOwnLink = (query: string) => query === written;

/** Sets the given keys in the address, dropping those without a value. */
export function writeLink(values: Record<string, string | undefined>) {
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) params.delete(key);
    else params.set(key, value);
  }
  written = params.toString();
  if (`?${written}` === (window.location.search || "?")) return;
  window.history.replaceState(
    window.history.state,
    "",
    written ? `?${written}` : window.location.pathname,
  );
}
