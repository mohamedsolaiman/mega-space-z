# MEGA SPACE-Z

A movie and TV show streaming interface built with Next.js, Tailwind CSS, and the TMDB API.

## Features

- Browse trending, popular, and top-rated movies & TV shows
- Search across the entire TMDB catalog
- Genre filtering
- Personal watchlist (saved to localStorage)
- TV show season/episode navigation
- Responsive design (mobile + desktop)

## Tech Stack

- **Next.js 16** — App Router, API routes
- **Tailwind CSS 4** — Styling
- **TMDB API** — Movie/TV data (proxied through `/api/tmdb`)
- **Vidking.net** — Video embed player

## Getting Started

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Build for production
npm run build
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

No API keys are required — the app proxies TMDB requests through `void.space-z.ai/api/tmdb`.

## Project Structure

```
src/
├── app/
│   ├── api/tmdb/    # TMDB API proxy route
│   ├── globals.css  # Global styles + Tailwind
│   ├── layout.tsx   # Root layout (fonts, metadata)
│   └── page.tsx     # Main application (all components)
public/
├── logo.svg
└── robots.txt
```

## License

MIT
