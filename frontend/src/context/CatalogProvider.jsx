import { useEffect, useState } from 'react'
import { fetchProducts } from '../api.js'
import { CatalogContext } from './CatalogContext.js'

function CatalogProvider({ children }) {
  const [params, setParams] = useState({})
  const [products, setProducts] = useState([])
  const [count, setCount] = useState(0)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)
  const [retryToken, setRetryToken] = useState(0)

  useEffect(() => {
    let ignore = false

    async function load() {
      setStatus('loading')
      setError(null)

      try {
        const data = await fetchProducts(params)
        if (!ignore) {
          setProducts(data.results)
          setCount(data.count)
          setStatus('success')
        }
      } catch (error) {
        if (!ignore) {
          setError(error.message)
          setStatus('error')
        }
      }
    }

    load()

    return () => {
      ignore = true
    }
  }, [params, retryToken])

  function retry() {
    setRetryToken((prev) => prev + 1)
  }

  const value = { products, count, status, error, retry, setParams }

  return (
    <CatalogContext.Provider value={value}>
      {children}
    </CatalogContext.Provider>
  )
}

export default CatalogProvider