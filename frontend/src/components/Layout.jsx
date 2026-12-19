import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import ErrorBoundary from './ErrorBoundary.jsx'
import Header from './Header.jsx'
import { useCart } from '../context/CartContext.js'

function Layout() {
  const { count } = useCart()
  const { pathname } = useLocation()

  useEffect(() => {
    document.title = count > 0 ? `(${count}) Цветочный магазин` : 'Цветочный магазин'
  }, [count, pathname])

  return (
    <>
      <Header />
      <main className="layout">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
    </>
  )
}

export default Layout