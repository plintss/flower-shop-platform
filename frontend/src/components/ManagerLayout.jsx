import { NavLink, Outlet } from 'react-router'

function ManagerLayout() {
  return (
    <section className="manager-layout">
      <h2>Кабинет менеджера</h2>

      <nav className="manager-nav">
        <NavLink to="/manager/orders">Заказы</NavLink>
        <NavLink to="/manager/products">Товары</NavLink>
        <NavLink to="/manager/reports">Отчёты</NavLink>
      </nav>

      <Outlet />
    </section>
  )
}

export default ManagerLayout