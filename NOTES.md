**Lab 1**

In which file are the <html> and <body> tags?

    app/layout.tsx defines the <html> and <body> tags in the root layout.

Which file renders the page at /?

    app/page.tsx

Which folder is for images and other static files, and how do you reference them?

    Put static files in public/ and reference them from the site root: public/poster.png is available at /poster.png.

What is tsconfig.json doing in your project?

    It configures TypeScript type checking, module resolution, JSX, path aliases, and which files belong to the project.

What does @/* mean in tsconfig.json? Write an import that uses it.

    It replaces long import paths by removing the need to write multiple paths to exit folders, instead just using an @ sign instead of ../
    "paths": {
      "@/*": ["./*"]
    }

What does app/layout.tsx import from next/font/google, and what does Next.js do with it at build time?

    It imports Geist and Geist_Mono. At build time, Next.js downloads the fonts and bundles them as self-hosted static assets.

What’s the difference between layout.tsx and page.tsx?

    layout.tsx defines shared UI, like a navbar, and renders the current page through children; page.tsx defines the content for a specific route, such as app/page.tsx for /

Where would you put a navbar that appears on every page?

    In app/layout.tsx, above {children}, so the navbar is shared by every page.

What is globals.css for, and where is it imported?

    globals.css defines styles that apply across the app, and the root layout, app/layout.tsx, loads it with import "./globals.css".

What is AGENTS.md, and does your app need it to run?

    It is a Markdown file with project instructions for AI coding agents. The app does not need it to build or run.

------------------------------------------------

**Lab 2**

In the page source, are the movie titles present for `/movies`? For `/movies-client`? Why?

    /movies: yes. The server waits for getMovies() and includes the titles in the HTML it sends. /movies-client: no. Its initial HTML says “Loading movies…” because the browser only fetches /movies.json after useEffect runs.

Without the `force-dynamic` line of Part E, you run `npm run build` again tomorrow, then `npm start`, without changing anything else. What does the "Rendered at" timestamp of `/movies` show, and why?

    It shows the time /movies was rendered during tomorrow’s build. Next.js generates the HTML during npm run build, and npm start serves that same HTML, so refreshing doesn’t change the timestamp.

Part E made every request to `/movies` about one second slower. Give one situation where `force-dynamic` is still the right choice, and explain why.

    I’d use force-dynamic for a ticket booking page that needs to show current seat availability. Rendering on each request lets the server check availability at that moment.

A classmate sees `[movies] rendered 6 movies` in the browser console and says: "So this code runs in the browser." What do you answer, and how can you prove it?

    The browser console is showing a copy of the server log in development. To prove it, you have to run the dynamic version in production, disable browser JavaScript, and reload /movies: the titles should still appear, and [movies] rendered 6 movies prints in the server terminal.

Which version would you choose for a public movie catalogue that changes once a week, and why?

    I’d choose static /movies and rebuild when the catalogue changes. Everyone sees the same list, the titles are already in the HTML, and visitors don’t have to wait for a fresh query on every visit.

------------------------

**Lab 3**

`NavLink` uses `usePathname`, a hook that only works in Client Components. Yet the page source of `/movies/2` already contains `aria-current="true"` on the Movies link. How is this possible?

    Next.js renders Client Components into the initial HTML too. When it prerenders /movies/2, NavLink sees that the path starts with /movies/ and marks Movies as the active section. The browser can then update the link as you navigate.

Why does `generateStaticParams` return `String(movie.id)` and not `movie.id`? And why does `/movies/42` give a 404 in Part C without running the code of the page?

    URL parameters are strings, but the IDs in our JSON are numbers. String(movie.id) gives Next.js the format it expects. Since dynamicParams is false and 42 wasn’t in the build’s list, Next.js returns a 404 without running the movie detail page.

In Part D, why is the note kept between `/movies` and `/movies/2`, and lost when you go through `/about`?

    /movies and /movies/2 share the same Movies layout. When I navigate between them using the app links, only the page inside the layout changes, so the input keeps its text. Going to /about leaves the Movies layout; returning creates a fresh input

In Part E, step 4, where is the real message of the error, and why does Next.js not send it to the browser?

    Movie database unavailable is in the server terminal. The browser gets a generic message and an error identifier so server details aren’t exposed. The identifier can help match the browser error to the server log.

Under `npm run dev`, "Loading the movies..." appears when you open `/movies/2`. Under `npm start` it does not, but it still appears on `/movies`. Why?

    In dev, /movies/2 runs the simulated query when I open it, so there’s a wait. In production, the detail page is already built, so that query has already happened. The /movies list still uses force-dynamic, so it runs the query on each request and can still show the loading message.

------------------------

**Lab 4, part 1**

### 1. API calls during the Part 1 build

For the fresh build described in Part 1, the seven expected calls are one GET to /api/movies to obtain the IDs in generateStaticParams, then one GET to each of /api/movies/1 through /api/movies/6.

generateMetadata and MoviePage both call getMovie with the same URL and fetch options. Next.js memoizes matching GET requests during rendering, so those two uses do not require two API calls for the same movie.

This is the Part 1 baseline. Part 2 introduces different fetch options, so its request count is explained separately below.

### 2. The dummy API key experiment

In the handout's experiment, the expected result is that the dummy value abc123 is absent from the browser JavaScript but present in the generated movie-page HTML. Anyone who receives that HTML can read it, including through View Source. Not being in the JavaScript bundle does not make a rendered value private.

A secret should be read and used inside a server-only module, for example to authenticate an outgoing API request. It should not be rendered, passed to a Client Component, or placed in a NEXT_PUBLIC_ variable.

This describes the supplied experiment; no local observation of the key test was recorded in these notes.

### 3. Why the two Server/Client boundary errors happen

An ordinary callback from the Server Component cannot be serialized as data for the Client Component. The button's click handler should be defined inside the Client Component; the server can pass serializable data such as movieTitle. This experiment does not use a Server Function.

A Client Component also cannot import and use our server-only data layer. The server-only marker makes Next.js reject that dependency during the build. Fetch on the server and pass the result as data, or have the browser fetch a public API directly. An import type is safe because it disappears when TypeScript is compiled.

These are the explanations for the intentional breaks, not a record that all three breaks were tested.

------------------------

**Lab 4, part 2**

### Part E: Rendering predictions and actual results

| Page | Fetch option | Prediction | Actual build result |
|---|---|---|---|
| /movies | `next: { revalidate: 10 }` | Prerendered with ISR and a 10-second revalidation interval | ○ with Revalidate 10s and Expire 1y |
| /movies/[id] | `cache: "force-cache"` with generateStaticParams | SSG for each known movie ID | ● for the six movie pages |

The list uses ISR because the catalogue can tolerate a short delay before updates appear. It serves a generated page quickly and can regenerate it in the background when a request arrives after the revalidation interval. Ten seconds is not a timer that refreshes the page without any traffic.

The detail pages use SSG because their content can be generated during the build. dynamicParams = false makes unknown movie IDs return a 404.

For the force-dynamic experiment, the build changed to ƒ /movies. I observed multiple page-render messages in the application terminal but fewer calls in the API terminal. In this experiment, page rendering and data caching were separate: rendering again did not necessarily mean fetching fresh data. The temporary force-dynamic line was removed afterward, restoring ISR.

### 1. Strategy of each page

| Page | Strategy | Build symbol | Why it fits |
|---|---|---|---|
| / | SSR with streaming | ƒ | The top-three list and vote timestamp use no-store requests for fresh data. Suspense lets the title and fallback arrive before the list. |
| /movies | ISR | ○ with 10s | The movie catalogue can be served from a generated page and refreshed in the background. |
| /movies/[id] | SSG | ● for each known ID | Individual movie details are generated in advance using generateStaticParams and force-cache. |
| /movies-client | CSR for the movie list, with an initially prerendered loading screen | ○ for the initial page | The list is fetched after the browser mounts the component. The initial HTML contains the loading state rather than the movie titles. |
| /about | Static prerendering | ○ | The informational content does not require a request-time fetch. |

The browser-rendered list does not make the entire /movies-client route dynamic on the server. Its loading screen can still be prerendered.



### 2. API calls during the clean Section E build

The eight expected calls at this stage are:

- Two GET requests to /api/movies: one from generateStaticParams with force-cache, and one from the list page with revalidate: 10. Their cache options differ.
- Six detail requests, one for each of /api/movies/1 through /api/movies/6.

For each detail page, generateMetadata and the page use the same URL and options, so the matching GET requests are deduplicated.

This count refers to the Section E exercise after clearing .next/cache. A later build can reuse cached responses and make fewer calls. Adding the no-store home page means its live data is fetched when the home page is requested.

### 3. Part F: Streaming and parallel requests

| Version | First byte (seconds) | Total (seconds) |
|---|---:|---:|
| Sequential, without Suspense | 2.630693 | 2.631391 |
| Sequential, with Suspense | 0.107606 | 2.642837 |
| Parallel, with Suspense | 0.097207 | 1.603156 |

Without Suspense, the first byte and total time were almost identical: about 2.63 seconds. The response waited for the sequential movie and vote requests. This matches the API's approximately 1-second movie request followed by its 1.5-second votes request.

Suspense reduced the first-byte time from 2.630693 seconds to 0.107606 seconds by allowing the heading and "Counting the votes..." fallback to arrive before the results. The total stayed around 2.64 seconds: streaming improved when the response started, not the speed of the underlying requests.

With Promise.all, total time fell to 1.603156 seconds and the first byte remained quick at 0.097207 seconds. The requests are independent, so they can start together. Waiting for both then takes approximately the slower request's duration rather than their combined durations.

Suspense improved the first byte. Promise.all improved total time. The small first-byte difference between the two streaming measurements is not enough on its own to attribute a further improvement to parallel fetching.

### Part G: Browser-side API comparison

/movies-client now fetches /api/movies directly from the browser using NEXT_PUBLIC_MOVIES_API_URL. I found the request with a browser user agent in the API terminal. The variable is public configuration, not a secret.

The fetch runs inside useEffect after the component mounts. The initial prerendered HTML contains "Loading movies..." rather than the movie list. The titles are added after the browser receives the response. In contrast, /movies includes the titles in the HTML generated on the server.

The page checks res.ok and catches failed requests, setting the failed state to display an error message. It imports only the Movie type from the server-only data layer. The unused public/movies.json file has been deleted.

### 4. Part H: API outage observations

I stopped the Movie API while keeping the production Next.js app running, then checked the pages.

| Page | What I observed | Why |
|---|---|---|
| /movies | The page still displayed all six movies and its render timestamp. | ISR could serve the last successfully generated page. If regeneration cannot reach the API, the last good version remains available. |
| /movies/2 | Inception's title, details, timestamp, and shortlist button were still displayed. | This detail page was prerendered with SSG and served without needing a new API response. |
| / | The heading and "Counting the votes..." fallback flashed briefly, then the default server-error screen appeared: "This page couldn't load." The fallback was so brief that capturing it required timing a screenshot during refresh. | The top-three component uses uncached requests, so it needs the live API. A stopped local server can refuse the connection immediately; the API's simulated delay never runs. Suspense provides a loading fallback, not an error boundary. The error boundary under app/movies does not cover the home page. |
| /movies-client | The page displayed "The movies could not be loaded. Is the Movie API running?" | The browser's direct API request failed. Its catch handler set failed to true, so the component displayed its error message. |

The brief fallback was an observation, not a measured 1 ms duration. There is no minimum display time for the Suspense fallback.

The screenshots do not establish an HTTP status code or the exact terminal error. Those should be checked separately rather than inferred from the visible error screen.

### Outage build and recovery check

The earlier Part B test showed that building with the API stopped failed with ECONNREFUSED 127.0.0.1:4001 while generateStaticParams fetched the movie list. Restarting the API allowed the build to succeed.

For Part H, I ran npm run build with the API stopped. Compilation and TypeScript checking passed, but the build failed while prerendering /movies with "TypeError: fetch failed" caused by "connect ECONNREFUSED 127.0.0.1:4001". The final message reported an export error on /movies/page and build worker exit code 1.

This differs from serving an existing successful build: ISR can keep serving a previously generated page during an outage, while a build that needs a fresh API response cannot finish generating that page.

After restarting the API, I ran npm run build again and it succeeded. This completed the Part H recovery check.

------------------------

**Lab 5, part 1**

### 1. Why does /api/movies/abc return 400, but /api/movies/99 return 404?

The ID must be a positive whole number. The value abc does not fit that format, so the API returns 400 Bad Request. The value 99 has a valid format, but no movie with that ID exists, so it returns 404 Not Found. This tells the client whether the input is invalid or the requested resource is missing.

### 2. Why does TopMovies call getVotes() directly instead of fetching its own API?

TopMovies is a Server Component, so it can call the server-only data layer directly. Fetching the app's own API would add an unnecessary HTTP request to reach the same getVotes() function. Calling the API does not inherently make the data stale; freshness depends on the rendering and caching strategy.

### 3. Why are the public API-address variable and CORS setup no longer needed, and why does POST return 405?

The browser now fetches the relative URL /api/movies. It uses the same scheme, host, and port as the page, so the browser supplies the origin automatically. We no longer need NEXT_PUBLIC_MOVIES_API_URL or CORS permissions for a separate server on port 4001.

POST /api/movies returns 405 Method Not Allowed because the route exists but only exports a GET handler. There is no POST handler for that endpoint at this stage.

------------------------

**Lab 5, part 2**

### 1. Why does the API check the rating if the form only offers 1 to 5?

The dropdown limits what I can select in the browser, but I can send a request straight to the API without opening the form. This PowerShell command sends a valid name and review with a rating of 7. The API should return `422` with an error for `rating` and leave the reviews unchanged.

```powershell
'{"author":"Sam","rating":7,"text":"Great dream heist."}' | curl.exe -i -X POST -H "Content-Type: application/json" --data-binary '@-' http://localhost:3000/api/movies/2/reviews
```

### 2. What happens without `revalidatePath()` and what does `router.refresh()` do?

Without `revalidatePath()`, the API still saves the review in `data/reviews.json`, but the static page at `/movies/2` can keep showing the old list. `router.refresh()` asks the server for the page again without reloading the whole browser tab. It doesn't clear the server's cache, so it can get the same old list back.

The POST handler calls `revalidatePath("/movies/2")` after saving the review. That marks the page for regeneration on the next visit, so when the form calls `router.refresh()`, the server reads the updated reviews.

### 3. Which files change when Prisma replaces the JSON files?

The main change is in `lib/movies.ts`, where the functions will use Prisma queries instead of reading and writing JSON files. We'll add `lib/prisma.ts` for the database client, along with the Prisma schema, migrations and seed script. We'll keep `data/seed/` to populate the database and remove the three working JSON files and the old reset script.

The pages, components, API routes, `lib/validate.ts` and `lib/http.ts` can stay the same because the functions in `lib/movies.ts` still take the same inputs and return the same data. For example, the movie page still calls `getReviews(movie.id)` and gets an array of reviews.
