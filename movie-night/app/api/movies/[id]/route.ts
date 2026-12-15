import type { NextRequest } from "next/server";
import { getMovie, parseId } from "@/lib/movies";
import { jsonError, serverError } from "@/lib/http";

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/movies/[id]">,
) {
  const id = parseId((await ctx.params).id);

  if (!id) {
    return jsonError(400, "The id must be a positive whole number");
  }

  try {
    const movie = await getMovie(id);

    if (!movie) {
      return jsonError(404, "Movie not found");
    }

    return Response.json(movie);
  } catch (err) {
    return serverError(err);
  }
}