import { answerCocktailQuestion } from "../../../lib/cocktails";
import type { AssistantRequest } from "../../../lib/cocktails";

export const runtime = "edge";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<AssistantRequest>;
    if (typeof body.message !== "string" || !body.message.trim()) {
      return Response.json({ error: "message must be a non-empty string" }, { status: 400 });
    }
    if (body.message.length > 2000) {
      return Response.json({ error: "message is too long (maximum 2000 characters)" }, { status: 400 });
    }
    const result = answerCocktailQuestion(body.message, body.context ?? {});
    return Response.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json({ error: "request body must be valid JSON" }, { status: 400 });
    }
    console.error("Cocktail assistant failed", error);
    return Response.json({ error: "assistant is temporarily unavailable" }, { status: 500 });
  }
}
