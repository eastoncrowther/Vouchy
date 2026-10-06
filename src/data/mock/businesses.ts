/**
 * Fictional businesses. Names, addresses and the town of Willow Bend are
 * invented for demo purposes and do not refer to real companies.
 */
import type { Address, Business, OpeningHours } from '../models';

import { images } from './images';

type WeekHours = Business['hours'];

/** Builds a week from weekday hours plus optional weekend overrides. */
function week(
  weekday: OpeningHours | null,
  weekend: { sat?: OpeningHours | null; sun?: OpeningHours | null } = {},
): WeekHours {
  const sat = weekend.sat === undefined ? weekday : weekend.sat;
  const sun = weekend.sun === undefined ? weekday : weekend.sun;
  return [sun, weekday, weekday, weekday, weekday, weekday, sat];
}

const h = (open: string, close: string): OpeningHours => ({ open, close });

function address(street: string): Address {
  return { street, city: 'Willow Bend', region: 'OR', postalCode: '97999' };
}

export const businesses: readonly Business[] = [
  // Food
  {
    id: 'b-brickember',
    name: 'Brickember Pizza Co.',
    categoryId: 'food',
    tagline: 'Wood-fired pies and garden salads',
    address: address('214 Juniper Ave'),
    hours: week(h('11:00', '22:00'), { sun: h('12:00', '21:00') }),
    distanceMiles: 0.4,
    image: images.pizza,
  },
  {
    id: 'b-tallstack',
    name: 'Tallstack Burger Bar',
    categoryId: 'food',
    tagline: 'Smash burgers, hand-cut fries, thick shakes',
    address: address('88 Cannery Row'),
    hours: week(h('11:00', '23:00')),
    distanceMiles: 1.2,
    image: images.burger,
  },
  {
    id: 'b-calle-verde',
    name: 'Calle Verde Taquería',
    categoryId: 'food',
    tagline: 'Street tacos and fresh-pressed tortillas',
    address: address('1530 Alder St'),
    hours: week(h('10:00', '21:00'), { sun: null }),
    distanceMiles: 0.8,
    image: images.tacos,
  },
  // Coffee & Treats
  {
    id: 'b-daybreak',
    name: 'Daybreak Ritual Coffee',
    categoryId: 'coffee-treats',
    tagline: 'Small-batch roasts and slow mornings',
    address: address('9 Millpond Ln'),
    hours: week(h('06:30', '16:00'), { sat: h('07:00', '15:00'), sun: h('08:00', '14:00') }),
    distanceMiles: 0.2,
    image: images.latteArt,
  },
  {
    id: 'b-crumb-kettle',
    name: 'Crumb & Kettle Bakehouse',
    categoryId: 'coffee-treats',
    tagline: 'Cookies, layer cakes and loose-leaf tea',
    address: address('402 Hazel Ct'),
    hours: week(h('07:00', '18:00'), { sun: null }),
    distanceMiles: 1.6,
    image: images.cookies,
  },
  {
    id: 'b-twin-cone',
    name: 'Twin Cone Creamery',
    categoryId: 'coffee-treats',
    tagline: 'Churned-in-house ice cream and cupcakes',
    address: address('77 Lakeshore Blvd'),
    hours: week(h('12:00', '21:00'), { sat: h('11:00', '22:00'), sun: h('11:00', '22:00') }),
    distanceMiles: 2.3,
    image: images.iceCream,
  },
  // Entertainment
  {
    id: 'b-lanternfly',
    name: 'Lanternfly Cinema',
    categoryId: 'entertainment',
    tagline: 'Independent films in a restored 1940s theater',
    address: address('600 Main St'),
    hours: week(h('14:00', '23:00'), { sat: h('11:00', '23:30'), sun: h('11:00', '22:00') }),
    distanceMiles: 0.9,
    image: images.cinema,
  },
  {
    id: 'b-pixel-harbor',
    name: 'Pixel Harbor Arcade',
    categoryId: 'entertainment',
    tagline: 'Retro cabinets, pinball and console nights',
    address: address('33 Foundry Way'),
    hours: week(h('15:00', '23:00'), { sat: h('12:00', '24:00'), sun: h('12:00', '22:00') }),
    distanceMiles: 3.1,
    image: images.arcade,
  },
  {
    id: 'b-copperline',
    name: 'Copperline Music Hall',
    categoryId: 'entertainment',
    tagline: 'Live local bands, five nights a week',
    address: address('1201 River Rd'),
    hours: week(h('18:00', '24:00'), { sun: null }),
    distanceMiles: 2.7,
    image: images.concert,
  },
  // Services
  {
    id: 'b-fadeline',
    name: 'Fadeline Barber Studio',
    categoryId: 'services',
    tagline: 'Classic cuts and hot-towel shaves',
    address: address('58 Birch St'),
    hours: week(h('09:00', '19:00'), { sun: null }),
    distanceMiles: 0.6,
    image: images.barber,
  },
  {
    id: 'b-stillbrook',
    name: 'Stillbrook Day Spa',
    categoryId: 'services',
    tagline: 'Massage, facials and a quiet hour to yourself',
    address: address('310 Cedar Hollow Dr'),
    hours: week(h('10:00', '20:00'), { sun: h('10:00', '17:00') }),
    distanceMiles: 1.9,
    image: images.spa,
  },
  {
    id: 'b-glimmerwash',
    name: 'Glimmerwash Auto Spa',
    categoryId: 'services',
    tagline: 'Touch-free washes and hand detailing',
    address: address('2450 Orchard Pkwy'),
    hours: week(h('08:00', '19:00'), { sun: h('09:00', '17:00') }),
    distanceMiles: 3.4,
    image: images.carWash,
  },
  // Retail
  {
    id: 'b-thread-thimble',
    name: 'Thread & Thimble Outfitters',
    categoryId: 'retail',
    tagline: 'Everyday basics and locally made goods',
    address: address('145 Market Sq'),
    hours: week(h('10:00', '19:00'), { sun: h('11:00', '17:00') }),
    distanceMiles: 0.7,
    image: images.apparel,
  },
  {
    id: 'b-mossgrove',
    name: 'Mossgrove Garden Supply',
    categoryId: 'retail',
    tagline: 'Houseplants, seeds and potting soil',
    address: address('980 Fernwood Rd'),
    hours: week(h('08:00', '18:00')),
    distanceMiles: 2.1,
    image: images.garden,
  },
  {
    id: 'b-greenhollow',
    name: 'Greenhollow Market',
    categoryId: 'retail',
    tagline: 'Neighborhood grocer with a farm-fresh produce wall',
    address: address('51 Station St'),
    hours: week(h('07:00', '22:00')),
    distanceMiles: 1.1,
    image: images.produce,
  },
];
