export type Product = {
  slug: string; name: string; category: string; price: number; description: string
  width_cm: number; depth_cm: number; height_cm: number
  material: string; color: string; image_url: string; featured?: boolean
}
export type Fit = { verdict: 'fits' | 'tight' | 'too_large' | 'unknown'; messages: string[]; guaranteed: boolean }
export type VisualizeResult = {
  fit: Fit; blocked: boolean; image?: string; mime?: string; note?: string; disclaimer: string
}
export type HistoryItem = { id: string; slug: string; name: string; image: string; mode: 'scale' | 'ai'; at: number }
export type Panel = 'favorites' | 'compare' | 'history' | null
export type SheetMode = 'detail' | 'visualize'
