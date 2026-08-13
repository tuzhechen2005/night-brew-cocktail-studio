// @ts-expect-error Explicit TypeScript extensions let Node ESM test this route directly.
import { getRecipe } from "../../../../lib/cocktails/catalog.ts";

export const runtime = "edge";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } },
) {
  const resolvedParams = await params;
  const recipe = getRecipe(decodeURIComponent(resolvedParams.id));
  if (!recipe) {
    return Response.json({ error: "recipe not found" }, { status: 404 });
  }
  return Response.json({ recipe }, {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
  });
}
