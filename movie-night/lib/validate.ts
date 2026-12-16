export type FieldErrors = Record<string, string>;

export type Validation<T> =
  | { ok: true; data: T }
  | { ok: false; fields: FieldErrors };

function asObject(body: unknown): Record<string, unknown> {
  return typeof body === "object" &&
    body !== null &&
    !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : {};
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" &&
    Number.isInteger(value) &&
    value > 0;
}

export function validateVoteInput(
  body: unknown,
): Validation<{ movieId: number }> {
  const { movieId } = asObject(body);

  if (!isPositiveInteger(movieId)) {
    return {
      ok: false,
      fields: {
        movieId: "A positive whole number, for example 2",
      },
    };
  }

  return {
    ok: true,
    data: { movieId },
  };
}