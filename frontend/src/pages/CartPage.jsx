import { Link, useNavigate } from 'react-router'
import Cart from '../components/Cart.jsx'
import { useCart } from '../context/CartContext.js'

function CartPage() {
  const navigate = useNavigate()
  const { lines, total, changeQuantity, removeFromCart, clearCart } = useCart()

  if (lines.length === 0) {
    return (
      <div>
        <p className="empty">Корзина пуста.</p>
        <Link to="/">Перейти в каталог</Link>
      </div>
    )
  }

  return (
    <Cart
      lines={lines}
      total={total}
      onChangeQuantity={changeQuantity}
      onRemove={removeFromCart}
      onClear={clearCart}
      onCheckout={() => navigate('/checkout')}
    />
  )
}

export default CartPage