import { siteConfig } from '../src/app/config/site.config';

/** Fail explicitly rather than allow a placeholder recipient to receive customer enquiries. */
const missing: string[] = [];
if (!/^\+?[1-9]\d{7,14}$/.test(siteConfig.contact.whatsapp))
  missing.push('WhatsApp number with country code');
if (!siteConfig.contact.phone.trim()) missing.push('Public phone number');
if (!siteConfig.contact.address.trim()) missing.push('Shop address');
if (!siteConfig.contact.hours.trim()) missing.push('Opening hours');
if (!siteConfig.url.startsWith('https://'))
  missing.push('Production HTTPS origin (run build with SITE_URL or on Vercel)');
if (missing.length) {
  console.error('[harsh-traders] launch.configuration.incomplete:', missing.join('; '));
  process.exitCode = 1;
} else console.info('[harsh-traders] launch.configuration.completed');
