import { test } from "node:test";
import assert from "node:assert/strict";
import { parseNotebook } from "./parse.ts";

const notebook = `---
title: Investigate failures
env: local
---
# Investigate failures

Some prose first.

\`\`\`sql first_query
SELECT error_code, count(*) FROM orders GROUP BY 1
\`\`\`

Click a row above, then:

\`\`\`sql user_details {env=prod_replica}
SELECT * FROM users WHERE id = {{first_query.user_id}}
\`\`\`
`;

test("front matter gives the notebook its title and default env", () => {
  const nb = parseNotebook(notebook);
  assert.equal(nb.title, "Investigate failures");
  assert.equal(nb.env, "local");
});

test("named sql fences become blocks, in file order", () => {
  const nb = parseNotebook(notebook);
  assert.equal(nb.blocks.length, 2);
  assert.equal(nb.blocks[0].name, "first_query");
  assert.equal(nb.blocks[0].sql, "SELECT error_code, count(*) FROM orders GROUP BY 1");
  assert.equal(nb.blocks[1].name, "user_details");
  assert.equal(nb.blocks[1].env, "prod_replica");
  assert.equal(nb.diagnostics.length, 0);
});

test("a block knows where its body sits in the text", () => {
  const nb = parseNotebook(notebook);
  const b = nb.blocks[0];
  assert.equal(notebook.slice(b.bodyStart, b.bodyEnd), b.sql);
});

test("a sql fence without a name is not a block", () => {
  const nb = parseNotebook("```sql\nSELECT 1\n```\n");
  assert.equal(nb.blocks.length, 0);
  assert.equal(nb.diagnostics.length, 0);
});

test("a fence in another language is not a block", () => {
  const nb = parseNotebook("```js first_query\nconsole.log(1)\n```\n");
  assert.equal(nb.blocks.length, 0);
});

test("two blocks with the same name are reported", () => {
  const nb = parseNotebook("```sql a\nSELECT 1\n```\n\n```sql a\nSELECT 2\n```\n");
  assert.equal(nb.diagnostics.length, 1);
  assert.equal(nb.diagnostics[0].code, "duplicate-name");
  assert.equal(nb.diagnostics[0].line, 5);
});

test("a notebook with no front matter still parses", () => {
  const nb = parseNotebook("# Hello\n\n```sql q\nSELECT 1\n```\n");
  assert.equal(nb.title, undefined);
  assert.equal(nb.blocks.length, 1);
});
