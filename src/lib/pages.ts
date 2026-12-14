export const PAGE_ORDER = ['surprise', 'wish', 'story', 'letter', 'finale'] as const

export type PageId = (typeof PAGE_ORDER)[number]

export function isPageId(value: string): value is PageId {
  return (PAGE_ORDER as readonly string[]).includes(value)
}

export function pageFromHash(hash: string): PageId | null {
  const id = hash.replace(/^#\/?/, '').trim()
  return isPageId(id) ? id : null
}

export function pageIndex(page: PageId) {
  return PAGE_ORDER.indexOf(page)
}
