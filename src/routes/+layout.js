// Single static page served from the apex domain. Prerender it, and keep SSR on
// so the prerendered HTML actually contains the page content (the portfolio
// repo disables SSR; here the markup matters for search engines and link previews).
export const prerender = true;
