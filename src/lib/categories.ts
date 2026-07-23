import type { Category, CategoryId } from '../types'

// Fixed, WCAG-contrast-checked palette. Backgrounds are mid-tone; each pairs
// with white text at >= 4.5:1 contrast. Single source of truth for color.
export const CATEGORIES: Category[] = [
  { id: 'deep-work', label: 'Deep Work', color: '#4f46e5', text: '#ffffff' },
  { id: 'learn', label: 'Learn', color: '#0f766e', text: '#ffffff' },
  { id: 'admin', label: 'Admin', color: '#b45309', text: '#ffffff' },
  { id: 'personal', label: 'Personal', color: '#be123c', text: '#ffffff' },
  { id: 'health', label: 'Health', color: '#0369a1', text: '#ffffff' },
]

export const CATEGORY_BY_ID: Record<CategoryId, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<CategoryId, Category>

/** Neutral styling for the unlabeled buffer block. */
export const BUFFER_STYLE = { color: 'var(--surface-2)', text: 'var(--text-muted)' }

export function categoryColor(id: CategoryId | null): { color: string; text: string } {
  if (id === null) return BUFFER_STYLE
  return CATEGORY_BY_ID[id]
}
