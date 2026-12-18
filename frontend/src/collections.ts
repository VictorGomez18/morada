import type { Product } from './types'

/** Ambientes curados con piezas existentes del catálogo (el orden es de izquierda a derecha en la escena). */
export type Collection = { id: string; title: string; blurb: string; slugs: string[]; wall: string; floor: string }

export const COLLECTIONS: Collection[] = [
  { id: 'salon', title: 'Salón', blurb: 'Sofá, sillón y luz para las tardes largas.', slugs: ['sillon-orsa', 'sofa-lauren', 'mesa-luna', 'lampara-arco'], wall: '#E6DDCB', floor: '#D3C6AC' },
  { id: 'comedor', title: 'Comedor', blurb: 'Mesa de roble, sillas de cuerda y un aparador.', slugs: ['aparador-cantera', 'mesa-tramuntana', 'silla-ambar'], wall: '#DADDC6', floor: '#C5C9AC' },
  { id: 'dormitorio', title: 'Dormitorio', blurb: 'Lino, madera clara y una luz tenue.', slugs: ['mesita-brisa', 'cama-alba', 'lampara-arco'], wall: '#EBDCCF', floor: '#D9C3B0' },
  { id: 'estudio', title: 'Estudio', blurb: 'Para trabajar sin ruido visual.', slugs: ['estanteria-rejilla', 'escritorio-estudio', 'silla-ergo-mono'], wall: '#DCD8CD', floor: '#C8C2B4' },
]

export const piecesOf = (c: Collection, all: Product[]) =>
  c.slugs.map((s) => all.find((p) => p.slug === s)).filter((p): p is Product => !!p)

export const collectionsOf = (slug: string) => COLLECTIONS.filter((c) => c.slugs.includes(slug))
