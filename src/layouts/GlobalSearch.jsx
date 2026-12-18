import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@/components/ui/Icon'
import { useData } from '@/store/DataProvider'

const SOURCES = [
  ['properties', 'Property', (p) => [p.name, `${p.address}, ${p.city}`]],
  ['customers', 'Customer', (c) => [c.name, c.email]],
  ['agents', 'Agent', (a) => [a.name, a.email]],
  ['orders', 'Order', (o, db) => [o.number, db.properties.find((p) => p.id === o.propertyId)?.name ?? '']],
]

const search = (db, query) => {
  const needle = query.trim().toLowerCase()
  if (needle.length < 2) return []
  return SOURCES.flatMap(([collection, kind, describe]) =>
    db[collection]
      .map((item) => ({ item, lines: describe(item, db) }))
      .filter(({ lines }) => lines.join(' ').toLowerCase().includes(needle))
      .slice(0, 4)
      .map(({ item, lines }) => ({
        to: collection === 'orders' ? `/orders?q=${item.number}` : `/${collection}/${item.id}`,
        kind,
        title: lines[0],
        detail: lines[1],
      })),
  )
}

const GlobalSearch = () => {
  const { db } = useData()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const results = search(db, query)
  const showList = open && query.trim().length > 1

  const go = (result) => {
    setQuery('')
    setOpen(false)
    navigate(result.to)
  }
  const onKeyDown = (event) => {
    if (event.key === 'Escape') setOpen(false)
    if (!results.length || !showList) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((active + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length)
    }
    if (event.key === 'Enter') go(results[active])
  }

  return (
    <div className="app-search global-search" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <div className="position-relative">
        <input
          type="search"
          className="form-control border-0"
          placeholder="Search everything"
          aria-label="Search everything"
          role="combobox"
          aria-expanded={showList}
          aria-controls="global-search-results"
          aria-activedescendant={showList && results.length ? `global-result-${active}` : undefined}
          value={query}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
            setOpen(true)
          }}
        />
        <Icon name="ri:search-line" className="search-widget-icon" />
      </div>
      {showList && (
        <div className="dropdown-menu show w-100 mt-1" id="global-search-results" role="listbox">
          {results.map((result, i) => (
            <button
              type="button"
              key={result.to}
              id={`global-result-${i}`}
              role="option"
              aria-selected={i === active}
              className={`dropdown-item d-flex justify-content-between gap-3 ${i === active ? 'bg-light' : ''}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(result)}>
              <span className="text-truncate">
                <span className="fw-medium">{result.title}</span> <span className="text-muted">{result.detail}</span>
              </span>
              <span className="text-muted">{result.kind}</span>
            </button>
          ))}
          {!results.length && <div className="px-3 py-2 text-muted">Nothing found</div>}
        </div>
      )}
    </div>
  )
}
export default GlobalSearch
