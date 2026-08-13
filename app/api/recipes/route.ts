// @ts-expect-error Explicit TypeScript extensions let Node ESM test this route directly.
import { queryRecipes } from "../../../lib/cocktails/catalog.ts";

export const runtime = "edge";

function boundedInteger(
  value: string | null,
  fallback: number,
  minimum: number,
  maximum = Number.MAX_SAFE_INTEGER,
): number | null {
  if (!value) return fallback;
  if (!/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= minimum && parsed <= maximum ? parsed : null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = boundedInteger(searchParams.get("page"), 1, 1);
  const limit = boundedInteger(searchParams.get("limit"), 20, 1, 100);
  const offset = boundedInteger(searchParams.get("offset"), 0, 0);
  if (page === null || limit === null || offset === null) {
    return Response.json(
      { error: "page must be a positive integer; limit must be 1–100; offset must be a non-negative integer" },
      { status: 400 },
    );
  }
  const result = queryRecipes({
    q: searchParams.get("q") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    strength: searchParams.get("strength") ?? undefined,
    difficulty: searchParams.get("difficulty") ?? undefined,
    ibaStatus: searchParams.get("ibaStatus") ?? undefined,
    page,
    limit,
    offset: searchParams.has("offset") ? offset : undefined,
  });
  return Response.json({
    ...result,
    recipes: result.items,
    total: result.pagination.total,
  }, {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
  });
}
