import { SITE } from './site';
export const agency = {
  '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: 'UP Asset Thailand', url: SITE,
  logo: SITE + '/icon.svg', telephone: ['+66958282226', '+66889925252'],
  address: { '@type': 'PostalAddress', addressLocality: 'Bangkok', addressCountry: 'TH' },
  areaServed: ['Bangkok', 'Phuket'], sameAs: ['https://line.me/R/ti/p/@upassetthailand'],
};
export const xim = {
  '@context': 'https://schema.org', '@type': 'ApartmentComplex', name: 'XIM Rama 3 – Suksawat',
  url: SITE + '/projects/xim-rama-3-suksawat', image: SITE + '/images/xim-tower.jpg',
  description: 'Finished 38-floor condominium on Suksawat Road by the Chao Phraya, 150 m from the future Phra Pradaeng station on the Purple Line South. 1–2 bedroom, Xtra Loft and penthouse units, 24–220 sqm.',
  numberOfAccommodationUnits: 730, petsAllowed: false,
  address: { '@type': 'PostalAddress', streetAddress: 'Suksawat Road', addressLocality: 'Phra Pradaeng', addressRegion: 'Samut Prakan', addressCountry: 'TH' },
  geo: { '@type': 'GeoCoordinates', latitude: 13.6557732, longitude: 100.5198389 },
  amenityFeature: ['25 m sky pool', 'Gym', 'Co-working lounge', 'Rooftop terrace'].map((n) => ({ '@type': 'LocationFeatureSpecification', name: n, value: true })),
};
