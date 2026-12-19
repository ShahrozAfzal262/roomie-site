export const FINISH_LABEL = {
  black: 'Black',
  wood: 'Wood',
  stone: 'Stone',
  sand: 'Sand',
  clear: 'Clear glass',
}

export const products = [
  {
    id: 'indoo',
    name: 'indoo',
    article: 'Article 1062',
    category: 'planters',
    type: 'Tall planter · Bird of paradise',
    price: 24,
    finishes: ['black', 'wood'],
    desc: 'A slender cylinder planter in glazed ceramic or turned oak, paired with a lush bird of paradise. Tall enough to anchor a corner, quiet enough for any room.',
  },
  {
    id: 'stria',
    name: 'stria',
    article: 'Article 1071',
    category: 'planters',
    type: 'Ribbed stone pot · Dracaena',
    price: 38,
    finishes: ['stone', 'sand'],
    desc: 'Hand-ribbed cast stone with a soft taper. Each groove catches the light differently through the day. Comes planted with a multi-stem dracaena.',
  },
  {
    id: 'drop',
    name: 'terra drop',
    article: 'Article 1083',
    category: 'terrariums',
    type: 'Hanging glass terrarium · Air plant',
    price: 32,
    finishes: ['clear'],
    desc: 'Mouth-blown teardrop glass with a side opening, river pebbles and a living air plant. Hangs from a waxed cotton cord with a brass spring.',
  },
  {
    id: 'orb',
    name: 'terra orb',
    article: 'Article 1084',
    category: 'terrariums',
    type: 'Hanging glass orb · Air plant',
    price: 29,
    finishes: ['clear'],
    desc: 'A perfectly round glass orb for small spaces. Comes with pebbles, an air plant and an oak ceiling clip.',
  },
]

export const getProduct = (id) => products.find((p) => p.id === id)
