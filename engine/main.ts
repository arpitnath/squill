import { parseNotebook } from "./notebook/parse.ts";
import { replaceBlockBody } from "./notebook/edit.ts";

const text = `# Scratch

\`\`\`sql first_query
SELECT 1
\`\`\`

prose between

\`\`\`sql second
SELECT 2
\`\`\`
`;

// const nb = parseNotebook(text);
// console.log(nb.blocks.map((b) => ({ name: b.name, sql: b.sql, start: b.bodyStart, end: b.bodyEnd })));

const result = replaceBlockBody(text, "first_query", "SELECT 1", "SELECT 42");
console.log(result);
if (result.ok) console.log(result.text);
