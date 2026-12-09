import { mkdirSync, writeFileSync } from 'node:fs';
import { siteConfig } from '../src/app/config/site.config';
import { products } from '../src/app/data/products.data';
/** Generate metadata from the same data that drives the prerendered pages. */
const escapeXml = (value: string) =>
  value.replace(
    /[<>&"']/g,
    (char) =>
      ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char] || char,
  );
const paths = [
  '',
  '/products',
  '/about',
  '/contact',
  '/wholesale',
  '/privacy-policy',
  '/terms',
  ...products.map((p) => `/products/${p.slug}`),
];
mkdirSync('public', { recursive: true });
writeFileSync(
  'public/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((path) => `<url><loc>${escapeXml(siteConfig.url + path)}</loc></url>`).join('')}</urlset>`,
);
writeFileSync(
  'public/robots.txt',
  `User-agent: *\nAllow: /\nDisallow: /order-list\nDisallow: /enquiry-list\nSitemap: ${siteConfig.url}/sitemap.xml\n`,
);
writeFileSync(
  'public/manifest.webmanifest',
  JSON.stringify({
    name: siteConfig.name,
    short_name: siteConfig.name,
    start_url: '/',
    display: 'standalone',
    background_color: '#25431b',
    theme_color: '#25431b',
    icons: [{ src: '/assets/brand-mark.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
  }),
);
console.info(`[harsh-traders] seo.generated: ${paths.length} routes`);
