import { test } from "node:test";
import assert from "node:assert/strict";
import { decode } from "./source.ts";

const utf8 = (s: string) => new TextEncoder().encode(s);

test("plain UTF-8 with LF line endings", () => {
  const file = decode(utf8("# Title\n\nsome prose\n"));
  assert.equal(file.text, "# Title\n\nsome prose\n");
  assert.equal(file.bom, false);
  assert.equal(file.eol, "\n");
});

test("a BOM is detected and removed from the text", () => {
  const bytes = new Uint8Array([0xef, 0xbb, 0xbf, ...utf8("hello\n")]);
  const file = decode(bytes);
  assert.equal(file.text, "hello\n");
  assert.equal(file.bom, true);
});

test("CRLF line endings are detected", () => {
  const file = decode(utf8("a\r\nb\r\n"));
  assert.equal(file.eol, "\r\n");
  assert.equal(file.text, "a\r\nb\r\n");
});

test("a file with no newline at all defaults to LF", () => {
  const file = decode(utf8("just one line"));
  assert.equal(file.eol, "\n");
});

test("invalid UTF-8 is refused", () => {
  const bytes = new Uint8Array([0x68, 0x69, 0xff, 0xfe]);
  assert.throws(() => decode(bytes));
});

test("non-ASCII text survives: emoji and accents", () => {
  const file = decode(utf8("café 🚀\n"));
  assert.equal(file.text, "café 🚀\n");
});
