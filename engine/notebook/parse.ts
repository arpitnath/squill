import { fromMarkdown } from "mdast-util-from-markdown";
import { frontmatter } from "micromark-extension-frontmatter";
import { frontmatterFromMarkdown } from "mdast-util-frontmatter";
import { parse as parseYaml } from "yaml";

export type Block = {
  name: string;
  env?: string;
  sql: string;
  line: number;
  bodyStart: number;
  bodyEnd: number;
};

export type Diagnostic = {
  code: "duplicate-name" | "bad-name" | "unknown-attribute" | "nested-block";
  message: string;
  line: number;
};

export type Notebook = {
  title?: string;
  env?: string;
  blocks: Block[];
  diagnostics: Diagnostic[];
};

export function parseNotebook(text: string): Notebook {
  const tree = fromMarkdown(text, {
    extensions: [frontmatter(["yaml"])],
    mdastExtensions: [frontmatterFromMarkdown(["yaml"])],
  });
  const first = tree.children[0];
  const meta = first?.type === "yaml" ? parseYaml(first.value) : {};

  const blocks: Block[] = [];
  const diagnostics: Diagnostic[] = [];
  const seen = new Set<string>();

  for (const node of tree.children) {
    if (node.type !== "code" || node.lang !== "sql" || !node.meta) continue;

    const [name, ...rest] = node.meta.trim().split(/\s+/);
    const line = node.position!.start.line;

    if (seen.has(name)) {
      diagnostics.push({
        code: "duplicate-name",
        message: `block "${name} is defined more than once"`,
        line,
      });
    }

    seen.add(name);

    const env = rest.join(" ").match(/\{env=([^}]+)\}/)?.[1];
    const bodyStart = text.indexOf("\n", node.position!.start.offset) + 1;
    const bodyEnd = bodyStart + node.value.length;

    blocks.push({
      name,
      env,
      sql: node.value,
      line,
      bodyStart,
      bodyEnd,
    });
  }

  return {
    title: meta.title,
    env: meta.env,
    blocks,
    diagnostics,
  };
}
