import "server-only";

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";

export type Movie = {
  id: number;
  title: string;
  year: number;
  genre: string;
  minutes: number;
};

export type Vote = {
  movieId: number;
  count: number;
};

export type Review = {
  id: number;
  movieId: number;
  author: string;
  rating: number;
  text: string;
  createdAt: string;
};

export type ReviewInput = Pick<Review, "author" | "rating" | "text">;

export type VoteResults = {
  votes: Vote[];
  countedAt: string;
};

async function read<T>(file: string): Promise<T> {
  const filePath = path.join(process.cwd(), "data", file);
  const contents = await readFile(filePath, "utf8");

  return JSON.parse(contents);
}

async function write(file: string, data: unknown): Promise<void> {
  const filePath = path.join(process.cwd(), "data", file);

  await writeFile(
    filePath,
    JSON.stringify(data, null, 2) + "\n"
  );
}

const LATENCY_MS = Number(process.env.DEMO_LATENCY_MS ?? 800);

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getMovies(): Promise<Movie[]> {
  await wait(LATENCY_MS);

  return read<Movie[]>("movies.json");
}

export const getMovie = cache(
  async (id: number): Promise<Movie | undefined> => {
    await wait(LATENCY_MS);

    const movies = await read<Movie[]>("movies.json");

    return movies.find((movie) => {
      return movie.id === id;
    });
  },
);

export async function getVotes(): Promise<VoteResults> {
  await wait(LATENCY_MS);

  return {
    votes: await read<Vote[]>("votes.json"),
    countedAt: new Date().toISOString(),
  };
}

export function parseId(value: string): number | null {
  return /^[1-9]\d*$/.test(value) ? Number(value) : null;
}

export async function addVote(
  movieId: number
): Promise<Vote | undefined> {
  const movies = await read<Movie[]>("movies.json");

  if (!movies.some((movie) => movie.id === movieId)) {
    return undefined;
  }

  const votes = await read<Vote[]>("votes.json");

  let vote = votes.find((v) => v.movieId === movieId);

  if (!vote) {
    vote = { movieId, count: 0 };
    votes.push(vote);
  }

  vote.count += 1
  await write("votes.json", votes)

  return vote;
}

export async function getReviews(
  movieId: number
): Promise<Review[]> {
  const reviews = await read<Review[]>("reviews.json");

  return reviews.filter((review) => {
    return review.movieId === movieId;
  });
}

export async function createReview(
  movieId: number,
  input: ReviewInput
): Promise<Review> {
  const reviews = await read<Review[]>("reviews.json");

  const review: Review = {
    id: Math.max(0, ...reviews.map((r) => r.id)) + 1,
    movieId,
    ...input,
    createdAt: new Date().toISOString(),
  };

  await write("reviews.json", [...reviews, review])

  return review;
}

export async function updateReview(
  movieId: number,
  reviewId: number,
  input: ReviewInput,
): Promise<Review | undefined> {
  const reviews = await read<Review[]>("reviews.json");

  const review = reviews.find((r) => {
    return r.id === reviewId && r.movieId === movieId;
  });

  if (!review) return undefined;

  Object.assign(review, input);

  await write("reviews.json", reviews)

  return review;
}

export async function deleteReview(
  movieId: number,
  reviewId: number
): Promise<boolean> {
  const reviews = await read<Review[]>("reviews.json");

  const remaining = reviews.filter((r) => {
    return !(r.id === reviewId && r.movieId === movieId);
  });

  if (remaining.length === reviews.length) {
    return false;
  }

  await write("reviews.json", remaining)

  return true;
}