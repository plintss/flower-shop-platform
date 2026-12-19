import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import Filters from '../components/Filters.jsx'
import ProductList from '../components/ProductList.jsx'
import { useCatalog } from '../context/CatalogContext.js'
import { useDebounce } from '../hooks/useDebounce.js'

const SORT_DEFAULT = 'default'
const PAGE_SIZE = 8

function CatalogPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { products, count, status, error, retry, setParams } = useCatalog()

  const query = searchParams.get('q') ?? ''
  const debouncedQuery = useDebounce(query, 300)
  const category = searchParams.get('category') ?? ''
  const onlyInStock = searchParams.get('stock') === '1'
  const sort = searchParams.get('sort') ?? SORT_DEFAULT
  const page = Number(searchParams.get('page') ?? '1')

  const [categories, setCategories] = useState([])

  useEffect(() => {
    setParams({
      search: debouncedQuery || undefined,
      category: category || undefined,
      ordering: sort === SORT_DEFAULT ? undefined : sort,
      page,
      page_size: PAGE_SIZE,
    })
  }, [debouncedQuery, category, sort, page, setParams])

  useEffect(() => {
    let ignore = false
    fetch('/api/catalog/categories/')
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => {
        if (!ignore) setCategories(data)
      })
      .catch(() => {
        if (!ignore) setCategories([])
      })
    return () => {
      ignore = true
    }
  }, [])

  function updateFilter(name, value) {
    const next = new URLSearchParams(searchParams)

    if (name === 'query') {
      if (value) next.set('q', value)
      else next.delete('q')
    } else if (name === 'category') {
      if (value) next.set('category', value)
      else next.delete('category')
    } else if (name === 'onlyInStock') {
      if (value) next.set('stock', '1')
      else next.delete('stock')
    } else if (name === 'sort') {
      if (value === SORT_DEFAULT) next.delete('sort')
      else next.set('sort', value)
    }

    next.delete('page')
    setSearchParams(next)
  }

  function resetFilters() {
    setSearchParams({})
  }

  function goToPage(newPage) {
    const next = new URLSearchParams(searchParams)
    if (newPage <= 1) next.delete('page')
    else next.set('page', String(newPage))
    setSearchParams(next)
  }

  if (status === 'loading') {
    return (
      <div className="product-list">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="card skeleton" />
        ))}
      </div>
    )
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

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE))

  return (
    <>
      <Filters
        filters={{ query, category, onlyInStock, sort }}
        categories={categories}
        onChange={updateFilter}
        onReset={resetFilters}
      />

      {products.length === 0 ? (
        <p className="empty">Ничего не найдено. Измените условия поиска.</p>
      ) : (
        <ProductList
          products={products}
          onSelect={(id) => navigate(`/products/${id}`)}
        />
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => goToPage(page - 1)}
          >
            ←
          </button>
          <span>
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => goToPage(page + 1)}
          >
            →
          </button>
        </div>
      )}
    </>
  )
}

export default CatalogPage