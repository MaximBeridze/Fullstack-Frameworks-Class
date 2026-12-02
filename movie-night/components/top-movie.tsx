import { getMovies, getVotes } from "@/lib/movies";
import Link from "next/link";

export async function TopMovies() {

  const [movies, { votes, countedAt }] = await Promise.all([
    getMovies({ cache: "no-store", }),
    getVotes({ cache: "no-store" }),
  ]);

  const top = [...votes]
    .sort((a, b) => {
      return b.count - a.count;
    })
    .slice(0, 3);

  return (
    <div>
      <ol className="list-decimal pl-6">
        {top.map((vote) => (
          <li key={vote.movieId}>
            <Link
              href={"/movies/" + vote.movieId}
              className="underline underline-offset-4"
            >
              {movies.find((movie) => {
                return movie.id === vote.movieId;
              })?.title}
            </Link>
            {" — "}
            {vote.count} votes
          </li>
        ))}
      </ol>
      <p>Votes counted at {countedAt}</p>
    </div>
  );
}