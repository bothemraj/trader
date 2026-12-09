import { publicSiteUrl } from './deployment.config';
/** Public business settings only. Keep undecided contact fields empty until verified. */
export const siteConfig = {
  name: 'Harsh Traders',
  tagline: 'Everyday essentials. Thoughtfully selected.',
  description:
    'Makhana and coconut essentials for your kitchen and your business. Explore the Harsh Traders retail and wholesale catalogue.',
  // TODO: Set SITE_URL in Vercel when the final domain is decided.
  url: publicSiteUrl,
  contact: {
    email: '', // TODO: Public business email.
    phone: '', // TODO: Public telephone number including country code.
    whatsapp: '', // TODO: Country code and digits, no spaces.
    address: '', // TODO: Verified shop address.
    hours: '', // TODO: Confirmed opening hours.
  },
};
