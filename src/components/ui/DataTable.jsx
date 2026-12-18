import { useMemo } from 'react'
import { Button, Card, Form, Row } from 'react-bootstrap'
import { useSearchParams } from 'react-router-dom'
import { today } from '@/utils/format'
import { downloadCsv } from '@/utils/files'
import Icon from './Icon'

const compare = (a, b) =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a ?? '').localeCompare(String(b ?? ''), undefined, { numeric: true })

/**
 * Searchable, filterable, sortable, paginated list. Its state lives in the URL, so the
 * Back button and shared links bring you back to the same view.
 *
 * columns: [{ key, label, value(row), render?(row), sortable?, csvOnly?, className? }]
 * filters: [{ key, label, options, value(row) }]
 * renderCard: optional; adds a grid view.
 */
const DataTable = ({ name, rows, columns, filters = [], searchText, renderCard, actions, empty }) => {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const sortKey = params.get('sort')
  const descending = params.get('dir') === 'desc'
  const view = renderCard && params.get('view') !== 'table' ? 'grid' : 'table'
  const pageSize = view === 'grid' ? 9 : 10

  const update = (changes, keepPage = false) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (!keepPage) next.delete('page')
        Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
        return next
      },
      { replace: true },
    )

  const visible = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    const result = rows.filter((row) => {
      const haystack = searchText(row).toLowerCase()
      return words.every((word) => haystack.includes(word)) && filters.every((f) => !params.get(f.key) || f.value(row) === params.get(f.key))
    })
    const column = columns.find((c) => c.key === sortKey)
    if (column) result.sort((a, b) => compare(column.value(a), column.value(b)) * (descending ? -1 : 1))
    return result
  }, [rows, columns, filters, params, query, sortKey, descending, searchText])

  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize))
  const page = Math.min(Math.max(1, Number(params.get('page')) || 1), pageCount)
  const pageRows = visible.slice((page - 1) * pageSize, page * pageSize)
  const shown = columns.filter((c) => !c.csvOnly)
  const filtered = Boolean(query) || filters.some((f) => params.get(f.key))
  const toggleSort = (key) => update({ sort: key, dir: sortKey === key && !descending ? 'desc' : '' })
  const clear = () => update(Object.fromEntries([['q', ''], ...filters.map((f) => [f.key, ''])]))

  return (
    <Card>
      <Card.Header className="d-flex flex-wrap gap-2 align-items-center border-bottom">
        <Form.Control
          type="search"
          className="table-search"
          placeholder={`Search ${name}`}
          aria-label={`Search ${name}`}
          value={query}
          onChange={(e) => update({ q: e.target.value })}
        />
        {filters.map((f) => (
          <Form.Select
            key={f.key}
            className="w-auto"
            aria-label={f.label}
            value={params.get(f.key) ?? ''}
            onChange={(e) => update({ [f.key]: e.target.value })}>
            <option value="">{f.label}: all</option>
            {f.options.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </Form.Select>
        ))}
        {filtered && (
          <Button variant="link" className="p-1" onClick={clear}>
            Clear
          </Button>
        )}
        <div className="ms-auto d-flex gap-2">
          {renderCard &&
            [
              ['grid', 'ri:layout-grid-line'],
              ['table', 'ri:list-check'],
            ].map(([mode, icon]) => (
              <Button
                key={mode}
                variant={view === mode ? 'primary' : 'light'}
                aria-label={`${mode} view`}
                aria-pressed={view === mode}
                onClick={() => update({ view: mode === 'table' ? 'table' : '' })}>
                <Icon name={icon} />
              </Button>
            ))}
          <Button variant="light" disabled={!visible.length} onClick={() => downloadCsv(`${name}-${today()}.csv`, columns, visible)}>
            <Icon name="ri:download-2-line" /> Export CSV
          </Button>
        </div>
      </Card.Header>

      {!visible.length ? (
        <Card.Body className="text-center py-5 text-muted">{filtered ? `No ${name} match your search.` : empty}</Card.Body>
      ) : view === 'grid' ? (
        <Card.Body>
          <Row xs={1} md={2} xxl={3} className="g-3">
            {pageRows.map(renderCard)}
          </Row>
        </Card.Body>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle text-nowrap table-hover mb-0">
            <thead className="bg-light-subtle">
              <tr>
                {shown.map((c) => (
                  <th key={c.key} className={c.className} aria-sort={sortKey === c.key ? (descending ? 'descending' : 'ascending') : undefined}>
                    {c.sortable === false ? (
                      c.label
                    ) : (
                      <button type="button" className="sort-button" onClick={() => toggleSort(c.key)}>
                        {c.label}
                        <Icon
                          size={14}
                          name={sortKey !== c.key ? 'ri:expand-up-down-line' : descending ? 'ri:arrow-down-line' : 'ri:arrow-up-line'}
                        />
                      </button>
                    )}
                  </th>
                ))}
                {actions && <th className="text-end">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row) => (
                <tr key={row.id}>
                  {shown.map((c) => (
                    <td key={c.key} className={c.className}>
                      {c.render ? c.render(row) : c.value(row)}
                    </td>
                  ))}
                  {actions && (
                    <td>
                      <div className="d-flex gap-2 justify-content-end">{actions(row)}</div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {visible.length > 0 && (
        <Card.Footer className="d-flex flex-wrap justify-content-between align-items-center gap-2 border-top">
          <span className="text-muted">
            {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, visible.length)} of {visible.length}
          </span>
          {pageCount > 1 && (
            <div className="d-flex align-items-center gap-2">
              <Button variant="light" size="sm" disabled={page === 1} onClick={() => update({ page: String(page - 1) }, true)}>
                Previous
              </Button>
              <span>
                Page {page} of {pageCount}
              </span>
              <Button variant="light" size="sm" disabled={page === pageCount} onClick={() => update({ page: String(page + 1) }, true)}>
                Next
              </Button>
            </div>
          )}
        </Card.Footer>
      )}
    </Card>
  )
}
export default DataTable
