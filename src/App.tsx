import { useEffect, useRef, useState } from 'react'
import { colorGroups, colorLabels, sprites, type ColorGroup } from './sprites'
import { exportCollection, loadCollection, saveCollection, validateCollection } from './storage'

type StatusFilter = 'all' | 'collected' | 'missing'
type GroupFilter = 'all' | ColorGroup

function App() {
  const [collectedIds, setCollectedIds] = useState<string[]>(loadCollection)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('all')
  const [managementOpen, setManagementOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const collected = new Set(collectedIds)
  const collectedCount = collectedIds.length
  const missingCount = sprites.length - collectedCount
  const percentage = Math.round(collectedCount / sprites.length * 100)
  const visibleSprites = sprites.filter((sprite) => {
    const statusMatches = statusFilter === 'all'
      || (statusFilter === 'collected' && collected.has(sprite.id))
      || (statusFilter === 'missing' && !collected.has(sprite.id))
    return statusMatches && (groupFilter === 'all' || sprite.colorGroup === groupFilter)
  })

  useEffect(() => {
    if (!saveCollection(collectedIds)) {
      setNotice('保存できませんでした。ブラウザの保存設定を確認してください。')
    }
  }, [collectedIds])

  function toggleSprite(id: string) {
    setCollectedIds((current) => current.includes(id)
      ? current.filter((savedId) => savedId !== id)
      : [...current, id])
  }

  function changeAll(collect: boolean) {
    const message = collect
      ? '全21種類を収集済みにしますか？'
      : '全21種類のチェックを解除しますか？'
    if (window.confirm(message)) {
      setCollectedIds(collect ? sprites.map((sprite) => sprite.id) : [])
      setNotice(collect ? '全種類を収集済みにしました。' : 'すべてのチェックを解除しました。')
      setManagementOpen(false)
    }
  }

  async function importFile(file: File | undefined) {
    if (!file) return

    try {
      const content = await file.text()
      const ids = validateCollection(JSON.parse(content))
      if (window.confirm(`ファイルの収集データ（${ids.length}件）で現在のデータを置き換えますか？`)) {
        setCollectedIds(ids)
        setNotice(`${ids.length}件の収集データを読み込みました。`)
        setManagementOpen(false)
      }
    } catch (error) {
      setNotice(error instanceof SyntaxError
        ? '有効なJSONファイルを選択してください。'
        : error instanceof Error ? error.message : 'ファイルを読み込めませんでした。')
    } finally {
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <div className="site-name">Fortnite Sprite Tracker <span>非公式</span></div>
          <div className="management">
            <button
              className="management-toggle"
              type="button"
              aria-expanded={managementOpen}
              aria-controls="management-actions"
              onClick={() => setManagementOpen((open) => !open)}
            >
              データ管理 <span aria-hidden="true">▾</span>
            </button>
            {managementOpen && (
              <div id="management-actions" className="management-actions">
                <button type="button" onClick={() => exportCollection(collectedIds)}>JSONを保存</button>
                <button type="button" onClick={() => fileInput.current?.click()}>JSONを読み込む</button>
                <button type="button" onClick={() => changeAll(true)}>すべて収集済みにする</button>
                <button type="button" onClick={() => changeAll(false)}>全チェックを解除</button>
              </div>
            )}
            <input
              ref={fileInput}
              className="visually-hidden"
              type="file"
              accept=".json,application/json"
              aria-label="収集データのJSONファイル"
              onChange={(event) => void importFile(event.target.files?.[0])}
            />
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="heading-row">
          <div>
            <h1>精霊コレクション</h1>
            <p className="season-name">Fortnite Infinity シーズン1</p>
            <p>画像を選んで収集状況を記録できます。記録はこのブラウザに保存されます。</p>
          </div>
          <div className="completion" aria-live="polite">
            {collectedCount === sprites.length ? 'コンプリート' : `${collectedCount} / ${sprites.length} 収集済み`}
          </div>
        </div>

        <section className="progress-section" aria-label="収集の進捗">
          <div className="progress-summary">
            <span>全 <strong>{sprites.length}</strong></span>
            <span>収集済み <strong>{collectedCount}</strong></span>
            <span>未収集 <strong>{missingCount}</strong></span>
            <span>収集率 <strong>{percentage}%</strong></span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="全体の収集率"
            aria-valuenow={collectedCount}
            aria-valuemin={0}
            aria-valuemax={sprites.length}
          >
            <div className="progress-fill" style={{ width: `${percentage}%` }} />
          </div>
          <div className="group-progress">
            {colorGroups.map((group) => {
              const groupSprites = sprites.filter((sprite) => sprite.colorGroup === group)
              const groupCount = groupSprites.filter((sprite) => collected.has(sprite.id)).length
              return (
                <span className={`group-count ${group}`} key={group}>
                  <i aria-hidden="true" />{colorLabels[group]} <strong>{groupCount}/{groupSprites.length}</strong>
                </span>
              )
            })}
          </div>
        </section>

        <section className="collection-section" aria-labelledby="list-title">
          <div className="section-heading">
            <h2 id="list-title">精霊一覧</h2>
            <span>{visibleSprites.length}種類を表示</span>
          </div>
          <div className="filters">
            <fieldset>
              <legend>収集状態</legend>
              <div className="filter-options">
                {([['all', 'すべて'], ['collected', '収集済み'], ['missing', '未収集']] as const).map(([value, label]) => (
                  <button
                    type="button"
                    key={value}
                    className={statusFilter === value ? 'active' : ''}
                    aria-pressed={statusFilter === value}
                    onClick={() => setStatusFilter(value)}
                  >{label}</button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>画像の色による分類</legend>
              <div className="filter-options">
                <button type="button" className={groupFilter === 'all' ? 'active' : ''} aria-pressed={groupFilter === 'all'} onClick={() => setGroupFilter('all')}>すべて</button>
                {colorGroups.map((group) => (
                  <button type="button" key={group} className={groupFilter === group ? 'active' : ''} aria-pressed={groupFilter === group} onClick={() => setGroupFilter(group)}>{colorLabels[group]}</button>
                ))}
              </div>
            </fieldset>
          </div>

          {visibleSprites.length === 0 ? (
            <p className="empty-state">条件に合う精霊はありません。</p>
          ) : (
            <div className="sprite-grid">
              {visibleSprites.map((sprite) => {
                const isCollected = collected.has(sprite.id)
                const number = String(sprite.order).padStart(2, '0')
                return (
                  <button
                    type="button"
                    className={`sprite-tile ${isCollected ? 'is-collected' : ''}`}
                    key={sprite.id}
                    aria-pressed={isCollected}
                    aria-label={`No.${number}、${colorLabels[sprite.colorGroup]}、${isCollected ? '収集済み' : '未収集'}`}
                    onClick={() => toggleSprite(sprite.id)}
                  >
                    <span className="sprite-image-wrap">
                      <img src={`${import.meta.env.BASE_URL}${sprite.imagePath}`} alt="" loading={sprite.order > 12 ? 'lazy' : 'eager'} />
                      <span className="checkmark" aria-hidden="true">✓</span>
                    </span>
                    <span className="sprite-caption"><strong>No.{number}</strong><span>{colorLabels[sprite.colorGroup]}</span></span>
                  </button>
                )
              })}
            </div>
          )}
        </section>
        <p className="notice" role="status" aria-live="polite">{notice}</p>
      </main>

      <footer className="site-footer">
        <p>このサイトは非公式ファンサイトです。Epic Gamesによる制作・承認・運営ではありません。</p>
        <p>Created by KaN</p>
        <a href="https://legal.epicgames.com/epicgames/fan-art-policy" target="_blank" rel="noreferrer">Epic Games ファンコンテンツポリシー</a>
      </footer>
    </>
  )
}

export default App
