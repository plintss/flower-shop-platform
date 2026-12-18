export function filterProducts(products, filters) {
  return products.filter((product) => {
    const matchesQuery =
      filters.query.trim() === '' ||
      product.title.toLowerCase().includes(filters.query.trim().toLowerCase())

    const matchesCategory =
      filters.category === '' || product.category === filters.category

    const matchesStock = !filters.onlyInStock || product.stock > 0

    return matchesQuery && matchesCategory && matchesStock
  })
}

export function sortProducts(products, sort) {
  if (sort === 'price-asc') {
    return products.toSorted((a, b) => a.price - b.price)
  }

  if (sort === 'price-desc') {
    return products.toSorted((a, b) => b.price - a.price)
  }

  if (sort === 'title') {
    return products.toSorted((a, b) => a.title.localeCompare(b.title, 'ru'))
  }

  return products
}