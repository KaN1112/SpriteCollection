export type ColorGroup = 'blue' | 'purple' | 'orange' | 'gold'

export type Sprite = {
  id: string
  order: number
  officialName: string | null
  japaneseName: string | null
  rarity: string | null
  colorGroup: ColorGroup
  imagePath: string
  variation: string | null
  season: string | null
}

export const colorLabels: Record<ColorGroup, string> = {
  blue: 'レア',
  purple: 'エピック',
  orange: 'レジェンド',
  gold: 'ミシック',
}

export const colorGroups: ColorGroup[] = ['blue', 'purple', 'orange', 'gold']

export const sprites: Sprite[] = Array.from({ length: 21 }, (_, index) => {
  const order = index + 1
  const colorGroup: ColorGroup = order <= 6
    ? 'blue'
    : order <= 12
      ? 'purple'
      : order <= 19
        ? 'orange'
        : 'gold'

  return {
    id: `sprite-${String(order).padStart(3, '0')}`,
    order,
    officialName: null,
    japaneseName: null,
    rarity: null,
    colorGroup,
    imagePath: `sprites/sprite-${String(order).padStart(3, '0')}.webp`,
    variation: null,
    season: null,
  }
})
