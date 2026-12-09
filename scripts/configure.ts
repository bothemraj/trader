import { writeFileSync } from 'node:fs';

/** These are public deployment origins, never credentials. Local builds stay usable offline. */
const host = process.env['VERCEL_PROJECT_PRODUCTION_URL'] || process.env['VERCEL_URL'];
const supplied = process.env['SITE_URL'] || (host ? `https://${host}` : 'http://localhost:4200');
const url = new URL(supplied);
if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
  throw new Error('SITE_URL must be a public HTTP(S) origin without credentials.');
}
writeFileSync(
  'src/app/config/deployment.config.ts',
  `// Generated public deployment origin.\nexport const publicSiteUrl = ${JSON.stringify(url.origin)};\n`,
);
console.info('[harsh-traders] deployment.configuration.completed');
