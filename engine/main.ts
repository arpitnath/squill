import { decode } from "./notebook/source.ts";

const bytes = new Uint8Array([
  0xef,
  0xbb,
  0xbf,
  ...new TextEncoder().encode("hello"),
]);

console.log(decode(bytes));
