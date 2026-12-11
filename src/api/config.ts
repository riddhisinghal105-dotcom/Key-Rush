// In production, VITE_API_URL is set on Vercel. Locally it falls back to localhost.
export const API_URL: string =
  import.meta.env.VITE_API_URL ?? 'http://localhost:4000'