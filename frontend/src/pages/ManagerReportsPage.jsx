import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { formatPrice } from '../utils/format.js'

const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium' })

function formatDateInput(date) {
  return date.toISOString().slice(0, 10)
}

function getDefaultFrom() {
  const d = new Date()
  d.setDate(d.getDate() - 30)
  return formatDateInput(d)
}

function getDefaultTo() {
  return formatDateInput(new Date())
}

const initialSort = { key: 'quantity', dir: 'desc' }

function ManagerReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const from = searchParams.get('from') ?? getDefaultFrom()
  const to = searchParams.get('to') ?? getDefaultTo()

  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [sort, setSort] = useState(initialSort)
  const [isDownloading, setIsDownloading] = useState(false)

  useEffect(() => {
    let ignore = false
    setData(null)
    setError(null)

    const token = localStorage.getItem('flower-shop-access')
    const params = new URLSearchParams({ from, to })

    fetch(`/api/manager/reports/summary/?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (response) => {
        if (!response.ok) {
          const body = await response.json().catch(() => ({}))
          throw new Error(body.detail ?? `Ошибка ${response.status}`)
        }
        return response.json()
      })
      .then((result) => {
        if (!ignore) setData(result)
      })
      .catch((error) => {
        if (!ignore) setError(error.message)
      })

    return () => {
      ignore = true
    }
  }, [from, to])

  function updatePeriod(name, value) {
    const next = new URLSearchParams(searchParams)
    next.set(name, value)
    setSearchParams(next)
  }

  function toggleSort(key) {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'desc' },
    )
  }

  async function downloadCsv() {
    setIsDownloading(true)
    try {
      const token = localStorage.getItem('flower-shop-access')
      const params = new URLSearchParams({ from, to })
      const response = await fetch(`/api/manager/reports/export/?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.ok) {
        throw new Error(`Сервер ответил ошибкой ${response.status}`)
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `report-${from}-${to}.csv`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (error) {
      setError(error.message)
    } finally {
      setIsDownloading(false)
    }
  }

  if (error) {
    return <p className="field-error">Не удалось загрузить отчёт: {error}</p>
  }

  if (data === null) {
    return <p className="empty">Загрузка…</p>
  }

  const maxRevenue = Math.max(
    1,
    ...data.revenue_by_day.map((point) => point.revenue),
  )

  const topProducts = [...data.top_products].sort((a, b) => {
    const av = a[sort.key]
    const bv = b[sort.key]
    if (typeof av === 'string') {
      return sort.dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
    }
    return sort.dir === 'asc' ? av - bv : bv - av
  })

  return (
    <section className="details">
      <h2>Отчёты</h2>

      <div className="report-controls">
        <label>
          С
          <input
            type="date"
            value={from}
            onChange={(e) => updatePeriod('from', e.target.value)}
          />
        </label>
        <label>
          По
          <input
            type="date"
            value={to}
            onChange={(e) => updatePeriod('to', e.target.value)}
          />
        </label>
        <button type="button" onClick={downloadCsv} disabled={isDownloading}>
          {isDownloading ? 'Скачиваем…' : 'Скачать CSV'}
        </button>
      </div>

      <h3>Выручка по дням</h3>
      {data.revenue_by_day.length === 0 ? (
        <p className="empty">Нет данных за период.</p>
      ) : (
        <div className="revenue-chart">
          {data.revenue_by_day.map((point) => (
            <div key={point.date} className="revenue-bar">
              <div
                className="revenue-bar-fill"
                style={{ height: `${(point.revenue / maxRevenue) * 100}%` }}
                title={`${point.date}: ${formatPrice(point.revenue)}`}
              />
              <span className="revenue-bar-label">
                {point.date.slice(5)}
              </span>
            </div>
          ))}
        </div>
      )}

      <h3>Заказы по статусам</h3>
      <ul className="status-report">
        {data.statuses.map((row) => (
          <li key={row.status}>
            {row.status === 'new'
              ? 'Новый'
              : row.status === 'done'
                ? 'Выполнен'
                : 'Отменён'}
            : {row.count}
          </li>
        ))}
      </ul>

      <h3>Топ-10 товаров</h3>
      <table className="order-items manager-orders">
        <thead>
          <tr>
            <th>
              <button type="button" onClick={() => toggleSort('title')}>
                Товар
              </button>
            </th>
            <th>
              <button type="button" onClick={() => toggleSort('quantity')}>
                Кол-во
              </button>
            </th>
            <th>
              <button type="button" onClick={() => toggleSort('revenue')}>
                Выручка
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          {topProducts.map((row) => (
            <tr key={row.title}>
              <td>{row.title}</td>
              <td>{row.quantity}</td>
              <td>{formatPrice(row.revenue)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

export default ManagerReportsPage