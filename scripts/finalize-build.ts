import { copyFileSync } from 'node:fs';

// Vercel serves this file with HTTP 404 for unknown static routes.
copyFileSync('dist/harsh-traders/browser/404/index.html', 'dist/harsh-traders/browser/404.html');
console.info('[harsh-traders] build.not-found-page.completed');
