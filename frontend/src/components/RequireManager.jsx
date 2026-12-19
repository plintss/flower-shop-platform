import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext.js'

function RequireManager() {
  const { user, status } = useAuth()

  if (status === 'checking') {
    return <p className="empty">Проверяем доступ…</p>
  }

  if (user === null) {
    return <Navigate to="/login" replace state={{ from: '/manager/orders' }} />
  }

  if (!user.is_manager) {
    return (
      <section className="details">
        <h2>Нет доступа</h2>
        <p>Раздел доступен только сотрудникам магазина.</p>
      </section>
    )
  }

  return <Outlet />
}

export default RequireManager