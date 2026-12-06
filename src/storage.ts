import { sprites } from './sprites'

const storageKey = 'fortnite-sprite-tracker:collection:v1'
const validIds = new Set(sprites.map((sprite) => sprite.id))

export type CollectionFile = {
  version: 1
  collectedIds: string[]
}

export function validateCollection(value: unknown): string[] {
  if (typeof value !== 'object' || value === null) {
    throw new Error('JSONの形式が正しくありません。')
  }

  const data = value as Record<string, unknown>

  if (data.version !== 1 || !Array.isArray(data.collectedIds)) {
    throw new Error('対応していない収集データ形式です。')
  }

  if (data.collectedIds.some((id) => typeof id !== 'string' || !validIds.has(id))) {
    throw new Error('不明な精霊IDが含まれています。')
  }

  if (new Set(data.collectedIds).size !== data.collectedIds.length) {
    throw new Error('精霊IDが重複しています。')
  }

  return data.collectedIds as string[]
}

export function loadCollection(): string[] {
  try {
    const saved = localStorage.getItem(storageKey)
    return saved === null ? [] : validateCollection(JSON.parse(saved))
  } catch {
    return []
  }
}

export function saveCollection(ids: string[]): boolean {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ version: 1, collectedIds: ids }))
    return true
  } catch {
    return false
  }
}

export function exportCollection(ids: string[]): void {
  const content: CollectionFile = { version: 1, collectedIds: ids }
  const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'fortnite-sprite-collection.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
