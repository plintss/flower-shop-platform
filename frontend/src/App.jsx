import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import RequireManager from './components/RequireManager.jsx'
import ManagerLayout from './components/ManagerLayout.jsx'
import CatalogPage from './pages/CatalogPage.jsx'
import ProductPage from './pages/ProductPage.jsx'
import CartPage from './pages/CartPage.jsx'
import CheckoutPage from './pages/CheckoutPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import MyOrdersPage from './pages/MyOrdersPage.jsx'
import OrderPage from './pages/OrderPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import './App.css'

const ManagerOrdersPage = lazy(() => import('./pages/ManagerOrdersPage.jsx'))
const ManagerProductsPage = lazy(() => import('./pages/ManagerProductsPage.jsx'))
const ManagerReportsPage = lazy(() => import('./pages/ManagerReportsPage.jsx'))

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<CatalogPage />} />
        <Route path="products/:productId" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />

        <Route element={<RequireAuth />}>
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="orders" element={<MyOrdersPage />} />
          <Route path="orders/:orderId" element={<OrderPage />} />
        </Route>

        <Route element={<RequireManager />}>
          <Route
            path="manager"
            element={
              <Suspense fallback={<p className="empty">Загрузка раздела…</p>}>
                <ManagerLayout />
              </Suspense>
            }
          >
            <Route
              index
              element={
                <Suspense fallback={<p className="empty">Загрузка…</p>}>
                  <ManagerOrdersPage />
                </Suspense>
              }
            />
            <Route
              path="orders"
              element={
                <Suspense fallback={<p className="empty">Загрузка…</p>}>
                  <ManagerOrdersPage />
                </Suspense>
              }
            />
            <Route
              path="products"
              element={
                <Suspense fallback={<p className="empty">Загрузка…</p>}>
                  <ManagerProductsPage />
                </Suspense>
              }
            />
            <Route
              path="reports"
              element={
                <Suspense fallback={<p className="empty">Загрузка…</p>}>
                  <ManagerReportsPage />
                </Suspense>
              }
            />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App