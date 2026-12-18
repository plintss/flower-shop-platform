import { useEffect, useState } from 'react'
import { fetchProduct } from '../api.js'
import { formatPrice } from '../utils/format.js'

function ProductDetails({ productId, inCart, onAdd, onClose }) {
  const [result, setResult] = useState({
    productId: null,
    product: null,
    error: null,
  })

  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const product = await fetchProduct(productId)
        if (!ignore) {
          setResult({ productId, product, error: null })
        }
      } catch (error) {
        if (!ignore) {
          setResult({ productId, product: null, error: error.message })
        }
      }
    }

    load()

    return () => {
      ignore = true
    }
  }, [productId])

  const isLoading = result.productId !== productId
  const product = isLoading ? null : result.product
  const error = isLoading ? null : result.error

  return (
    <section className="details">
      <button type="button" className="details-close" onClick={onClose}>
        Закрыть
      </button>

      {isLoading && <p className="empty">Загрузка…</p>}

      {error && <p className="field-error">{error}</p>}

      {product && (
        <>
          <span className="card-category">{product.category}</span>
          <h2>{product.title}</h2>
          <p className="card-price">{formatPrice(product.price)}</p>
          <p className="details-description">{product.description}</p>
          <p className="card-stock">
            Осталось: {product.stock - inCart} шт.
          </p>

          <button
            type="button"
            disabled={product.stock - inCart === 0}
            onClick={() => onAdd(product.id)}
          >
            В корзину
          </button>

          {inCart > 0 && <p className="card-incart">В корзине: {inCart}</p>}
        </>
      )}
    </section>
  )
}

export default ProductDetails