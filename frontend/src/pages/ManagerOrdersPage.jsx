import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { formatPrice } from '../utils/format.js'

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const STATUS_LABELS = {
  new: 'Новый',
  done: 'Выполнен',
  cancelled: 'Отменён',
}

const ALLOWED_TRANSITIONS = {
  new: ['done', 'cancelled'],
  done: [],
  cancelled: [],
}

function ManagerOrdersPage() {
  const [orders, setOrders] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [error, setError] = useState(null)
  const [busyId, setBusyId] = useState(null)

  async function loadOrders(filter = statusFilter) {
    setError(null)
    try {
      const token = localStorage.getItem('flower-shop-access')
      const params = new URLSearchParams()
      if (filter) params.set('status', filter)
      const url = `/api/manager/orders/${params.toString() ? `?${params}` : ''}`

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.ok) {
        throw new Error(`Сервер ответил ошибкой ${response.status}`)
      }

      const data = await response.json()
      setOrders(data)
    } catch (error) {
      setError(error.message)
    }
  }

  useEffect(() => {
    loadOrders('')
  }, [])

  async function changeStatus(orderId, newStatus) {
    setBusyId(orderId)
    setError(null)

    try {
      const token = localStorage.getItem('flower-shop-access')
      const response = await fetch(`/api/manager/orders/${orderId}/status/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.detail ?? `Сервер ответил ошибкой ${response.status}`)
      }

      await loadOrders()
    } catch (error) {
      setError(error.message)
    } finally {
      setBusyId(null)
    }
  }

  function onFilterChange(e) {
    const value = e.target.value
    setStatusFilter(value)
    loadOrders(value)
  }

  if (error && orders === null) {
    return <p className="field-error">Не удалось загрузить заказы: {error}</p>
  }

  if (orders === null) {
    return <p className="empty">Загрузка…</p>
  }

  return (
    <section className="details">
      <h2>Заказы</h2>

      <div className="manager-filter">
        <label>
          Статус
          <select value={statusFilter} onChange={onFilterChange}>
            <option value="">Все</option>
            <option value="new">Новый</option>
            <option value="done">Выполнен</option>
            <option value="cancelled">Отменён</option>
          </select>
        </label>
      </div>

      {error && <p className="field-error">{error}</p>}

      {orders.length === 0 ? (
        <p className="empty">Заказов нет.</p>
      ) : (
        <table className="order-items manager-orders">
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link to={`/orders/${order.id}`}>№{order.id}</Link>
                </td>
                <td>{dateFormat.format(new Date(order.created_at))}</td>
                <td>{order.full_name}</td>
                <td>{order.phone}</td>
                <td>{order.status_display}</td>
                <td>{formatPrice(order.total_price)}</td>
                <td>
                  {ALLOWED_TRANSITIONS[order.status]?.length > 0 ? (
                    <div className="status-actions">
                      {ALLOWED_TRANSITIONS[order.status].map((next) => (
                        <button
                          key={next}
                          type="button"
                          disabled={busyId === order.id}
                          onClick={() => changeStatus(order.id, next)}
                        >
                          {next === 'done' ? 'Выполнить' : 'Отменить'}
                        </button>
                      ))}
                    </div>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

export default ManagerOrdersPage