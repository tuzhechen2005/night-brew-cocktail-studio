// @ts-ignore Explicit TypeScript extensions let Node ESM test this route directly.
import { queryRecipes } from "../../../lib/cocktails/catalog.ts";

export const runtime = "edge";

function positiveInteger(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(1, Math.trunc(parsed)) : fallback;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const result = queryRecipes({
    q: searchParams.get("q") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    strength: searchParams.get("strength") ?? undefined,
    difficulty: searchParams.get("difficulty") ?? undefined,
    ibaStatus: searchParams.get("ibaStatus") ?? undefined,
    page: positiveInteger(searchParams.get("page"), 1),
    limit: Math.min(100, positiveInteger(searchParams.get("limit"), 20)),
  });
  return Response.json(result, {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
  });
}
