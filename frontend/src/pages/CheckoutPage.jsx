import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import CheckoutForm from '../components/CheckoutForm.jsx'
import { createOrder } from '../api.js'
import { useCart } from '../context/CartContext.js'
import { useCatalog } from '../context/CatalogContext.js'

function CheckoutPage() {
  const navigate = useNavigate()
  const { lines, total, clearCart } = useCart()
  const { status } = useCatalog()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [placedOrderId, setPlacedOrderId] = useState(null)

  async function placeOrder(customer) {
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const order = await createOrder({
        full_name: customer.full_name,
        phone: customer.phone,
        address: customer.address,
        delivery_date: customer.delivery_date,
        delivery_time: customer.delivery_time,
        postcard_text: customer.postcard_text,
        items: lines.map((line) => ({
          product_id: line.productId,
          quantity: line.quantity,
        })),
      })

      setPlacedOrderId(order.id)
      clearCart()
    } catch (error) {
      setSubmitError(error.message)
      setIsSubmitting(false)
    }
  }

  if (placedOrderId !== null) {
    return (
      <Navigate
        to={`/orders/${placedOrderId}`}
        replace
        state={{ justPlaced: true }}
      />
    )
  }

  if (status !== 'success') {
    return <p className="empty">Загрузка каталога…</p>
  }

  if (lines.length === 0) {
    return <Navigate to="/cart" replace />
  }

  return (
    <div className="narrow">
      <CheckoutForm
        total={total}
        isSubmitting={isSubmitting}
        submitError={submitError}
        onSubmit={placeOrder}
        onCancel={() => navigate('/cart')}
      />
    </div>
  )
}

export default CheckoutPage