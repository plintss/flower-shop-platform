import { Link, useNavigate, useParams } from 'react-router'
import ProductDetails from '../components/ProductDetails.jsx'
import { useCatalog } from '../context/CatalogContext.js'
import { useCart } from '../context/CartContext.js'

function ProductPage() {
  const { productId } = useParams()
  const navigate = useNavigate()
  const { products, status, error, retry } = useCatalog()
  const { getQuantity, addToCart } = useCart()

  if (status === 'loading') {
    return <p className="empty">Загрузка каталога…</p>
  }

  if (status === 'error') {
    return (
      <div className="load-error">
        <p>Не удалось загрузить каталог. {error}</p>
        <button type="button" onClick={retry}>
          Повторить
        </button>
      </div>
    )
  }

  const product = products.find((item) => String(item.id) === String(productId))

  if (!product) {
    return (
      <div>
        <p>Товар не найден.</p>
        <Link to="/">Вернуться в каталог</Link>
      </div>
    )
  }

  return (
    <ProductDetails
      productId={productId}
      inCart={getQuantity(productId)}
      onAdd={addToCart}
      onClose={() => navigate('/')}
    />
  )
}

export default ProductPage