"use client";

import { useEffect, useState } from "react";
import { MovieList } from "@/components/movie-list";
import type { Movie } from "@/lib/movies";

const GENRES = ["Animation", "Comedy", "Horror", "Sci-Fi", "Thriller"];

export default function MoviesClientPage() {
  const [movies, setMovies] = useState<Movie[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [genre, setGenre] = useState("");

  useEffect(() => {
    let ignore = false;

    async function load() {
      setMovies(null);
      setFailed(false);

      try {
        const query = genre
          ? "?genre=" + encodeURIComponent(genre)
          : "";

        const res = await fetch(`/api/movies${query}`);

        if (!res.ok) {
          throw new Error(`Movie API responded with ${res.status}`);
        }

        const data: Movie[] = await res.json();

        if (!ignore) {
          setMovies(data);
        }
      } catch {
        if (!ignore) {
          setFailed(true);
        }
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [genre]);

  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="text-3xl font-bold">Movies (client-rendered)</h1>
      <label htmlFor="genre">Genre</label>

      <select
        id="genre"
        value={genre}
        onChange={(e) => {
          setGenre(e.target.value)
        }}
      >
        <option value="">All genres</option>

        {GENRES.map((g) => (
          <option key={g} value={g}>
            {g}
          </option>
        ))}
      </select>
      {failed ? (
        <p className="mt-6" role="alert">
          The movies could not be loaded. Please try again.
        </p>
      ) : movies === null ? (
        <p className="mt-6" role="status">Loading movies...</p>
      ) : movies.length === 0 ? (
        <p className="mt-6">No movie in this genre.</p>
      ) : (
        <MovieList movies={movies} />
      )}
    </main>
  );
}