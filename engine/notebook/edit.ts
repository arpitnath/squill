import { parseNotebook } from "./parse.ts";

export type EditResult =
  | { ok: true; text: string }
  | { ok: false; reason: "not-found" | "conflict" };

export function replaceBlockBody(
  text: string,
  name: string,
  expectedBody: string,
  newBody: string,
): EditResult {
  const parsed = parseNotebook(text);

  const block = parsed.blocks.find((b) => b.name === name);

  if (!block) {
    return {
      ok: false,
      reason: "not-found",
    };
  }

  if (block.sql !== expectedBody) {
    return {
      ok: false,
      reason: "conflict",
    };
  }

  const next =
    text.slice(0, block.bodyStart) + newBody + text.slice(block.bodyEnd);

  return { ok: true, text: next };
}
