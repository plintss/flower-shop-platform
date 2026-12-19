import { Link, NavLink } from 'react-router'
import { useAuth } from '../context/AuthContext.js'
import { useCart } from '../context/CartContext.js'
import { useTheme } from '../context/ThemeContext.js'
import { formatPrice } from '../utils/format.js'

function Header() {
  const { count, total } = useCart()
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="header">
      <Link to="/" className="brand">
        Цветочный магазин
      </Link>

      <nav className="header-nav">
        <NavLink to="/" end>
          Каталог
        </NavLink>
        <NavLink to="/cart">
          {count > 0 ? `Корзина: ${count} шт. на ${formatPrice(total)}` : 'Корзина'}
        </NavLink>

        <button
          type="button"
          className="nav-theme"
          onClick={toggleTheme}
          title="Переключить тему"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {user ? (
          <>
            {user.is_manager && (
              <NavLink to="/manager/orders">Кабинет менеджера</NavLink>
            )}
            <NavLink to="/orders">Мои заказы</NavLink>
            <span className="nav-user">{user.username}</span>
            <button type="button" className="nav-logout" onClick={logout}>
              Выйти
            </button>
          </>
        ) : (
          <NavLink to="/login">Войти</NavLink>
        )}
      </nav>
    </header>
  )
}

export default Header