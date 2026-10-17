import { hasBom } from "../helpers/bytes.ts";

export type SourceFile = {
  text: string;
  bom: boolean;
  eol: "\n" | "\r\n";
};

export function decode(bytes: Uint8Array): SourceFile {
  const bom = hasBom(bytes);
  const text = new TextDecoder("utf-8", { fatal: true }).decode(
    bom ? bytes.subarray(3) : bytes,
  );

  return { text, bom, eol: text.includes("\r\n") ? "\r\n" : "\n" };
}
