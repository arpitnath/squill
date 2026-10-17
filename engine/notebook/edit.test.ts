import { test } from "node:test";
import assert from "node:assert/strict";
import { replaceBlockBody } from "./edit.ts";
import { parseNotebook } from "./parse.ts";

const notebook = `# Investigate

Some prose that must not change.

\`\`\`sql first_query
SELECT 1
\`\`\`

More prose.   with odd   spacing	and a tab.

\`\`\`sql second
SELECT 2
\`\`\`
`;

test("replaces only the named block's body", () => {
  const r = replaceBlockBody(notebook, "first_query", "SELECT 1", "SELECT 42");
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.text, notebook.replace("SELECT 1", "SELECT 42"));
});

test("everything outside the body is byte-identical", () => {
  const r = replaceBlockBody(notebook, "second", "SELECT 2", "SELECT\n  3");
  assert.equal(r.ok, true);
  if (!r.ok) return;
  const before = parseNotebook(notebook);
  const after = parseNotebook(r.text);
  assert.equal(r.text.slice(0, before.blocks[1].bodyStart), notebook.slice(0, before.blocks[1].bodyStart));
  assert.equal(r.text.slice(after.blocks[1].bodyEnd), notebook.slice(before.blocks[1].bodyEnd));
  assert.equal(after.blocks[1].sql, "SELECT\n  3");
});

test("the result parses back with the new body", () => {
  const r = replaceBlockBody(notebook, "first_query", "SELECT 1", "SELECT 42");
  if (!r.ok) throw new Error("expected ok");
  const nb = parseNotebook(r.text);
  assert.equal(nb.blocks[0].sql, "SELECT 42");
  assert.equal(nb.blocks[1].sql, "SELECT 2");
});

test("refuses when the block does not exist", () => {
  const r = replaceBlockBody(notebook, "missing", "x", "y");
  assert.deepEqual(r, { ok: false, reason: "not-found" });
});

test("refuses when the body on disk is not what the caller last saw", () => {
  const r = replaceBlockBody(notebook, "first_query", "SELECT 999", "SELECT 42");
  assert.deepEqual(r, { ok: false, reason: "conflict" });
});

test("works on a CRLF file without touching its line endings", () => {
  const crlf = notebook.replaceAll("\n", "\r\n");
  const r = replaceBlockBody(crlf, "first_query", "SELECT 1", "SELECT 42");
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.text.includes("\n"), true);
  assert.equal(r.text.split("\r\n").length, crlf.split("\r\n").length);
});
