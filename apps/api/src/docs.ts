import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { DocMeta } from "@fitfreakai/shared";

const here = path.dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = path.resolve(here, "../../../docs");

// Whitelist: slugs map to fixed filenames, so user input never reaches the filesystem path.
const REGISTRY: Record<string, DocMeta & { file: string }> = {
  spec: {
    slug: "spec",
    title: "Product Spec",
    description: "Full product requirements: modules, security, compliance, India launch.",
    file: "SPEC.md",
  },
  plan: {
    slug: "plan",
    title: "Implementation Plan",
    description: "Phased delivery plan with milestones, tasks, gating items and risks.",
    file: "IMPLEMENTATION_PLAN.md",
  },
};

export function listDocs(): DocMeta[] {
  return Object.values(REGISTRY).map(({ file: _file, ...meta }) => meta);
}

export async function getDoc(slug: string): Promise<(DocMeta & { content: string }) | null> {
  if (!Object.prototype.hasOwnProperty.call(REGISTRY, slug)) return null;
  const { file, ...meta } = REGISTRY[slug];
  const content = await readFile(path.join(DOCS_DIR, file), "utf8");
  return { ...meta, content };
}
