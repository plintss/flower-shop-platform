import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import Filters from '../components/Filters.jsx'
import ProductList from '../components/ProductList.jsx'
import { useCatalog } from '../context/CatalogContext.js'
import { filterProducts, sortProducts } from '../utils/catalog.js'

const SORT_DEFAULT = 'default'

function CatalogPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { products, status, error, retry } = useCatalog()

  const filters = {
    query: searchParams.get('q') ?? '',
    category: searchParams.get('category') ?? '',
    onlyInStock: searchParams.get('stock') === '1',
    sort: searchParams.get('sort') ?? SORT_DEFAULT,
  }

  const categories = [...new Set(products.map((product) => product.category))].toSorted()

  const visibleProducts = useMemo(
    () => sortProducts(filterProducts(products, filters), filters.sort),
    [products, filters.query, filters.category, filters.onlyInStock, filters.sort],
  )

  function updateFilter(name, value) {
    const next = new URLSearchParams(searchParams)

    const keys = {
      query: 'q',
      category: 'category',
      onlyInStock: 'stock',
      sort: 'sort',
    }

    const key = keys[name] ?? name

    if (name === 'onlyInStock') {
      if (value) {
        next.set('stock', '1')
      } else {
        next.delete('stock')
      }
    } else if (value === '' || value === SORT_DEFAULT) {
      next.delete(key)
    } else {
      next.set(key, String(value))
    }

    setSearchParams(next)
  }

  function resetFilters() {
    setSearchParams({})
  }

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

  return (
    <>
      <Filters
        filters={filters}
        categories={categories}
        onChange={updateFilter}
        onReset={resetFilters}
      />

      <ProductList
        products={visibleProducts}
        onSelect={(id) => navigate(`/products/${id}`)}
      />
    </>
  )
}

export default CatalogPage