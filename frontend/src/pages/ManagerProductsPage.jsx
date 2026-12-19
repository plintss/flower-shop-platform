import { useEffect, useState } from 'react'
import { formatPrice } from '../utils/format.js'

const STATUS_LABELS = {
  in_stock: 'В наличии',
  out_of_stock: 'Нет в наличии',
  hidden: 'Скрыт',
}

const initialForm = {
  title: '',
  category: '',
  price: '',
  stock: '',
  description: '',
  status: 'in_stock',
}

function ManagerProductsPage() {
  const [products, setProducts] = useState(null)
  const [categories, setCategories] = useState([])
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const token = localStorage.getItem('flower-shop-access')

  async function loadProducts() {
    setError(null)
    try {
      const response = await fetch('/api/manager/products/', {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!response.ok) throw new Error(`Ошибка ${response.status}`)
      setProducts(await response.json())
    } catch (error) {
      setError(error.message)
    }
  }

  async function loadCategories() {
    try {
      const response = await fetch('/api/catalog/categories/')
      if (!response.ok) throw new Error('Не удалось загрузить категории')
      setCategories(await response.json())
    } catch {
      setCategories([])
    }
  }

  useEffect(() => {
    loadProducts()
    loadCategories()
  }, [])

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null)
      return
    }
    const url = URL.createObjectURL(imageFile)
    setImagePreview(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile])

  function startCreate() {
    setEditing('new')
    setForm(initialForm)
    setImageFile(null)
    setError(null)
  }

  function startEdit(product) {
    setEditing(product.id)
    setForm({
      title: product.title,
      category: product.category_id ?? '',
      price: product.price,
      stock: product.stock,
      description: product.description,
      status: product.status,
    })
    setImageFile(null)
    setError(null)
  }

  function cancelEdit() {
    setEditing(null)
    setForm(initialForm)
    setImageFile(null)
  }

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function handleFileChange(e) {
    setImageFile(e.target.files?.[0] ?? null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('title', form.title)
      formData.append('category', form.category)
      formData.append('price', form.price)
      formData.append('stock', form.stock)
      formData.append('description', form.description)
      formData.append('status', form.status)
      if (imageFile) {
        formData.append('image', imageFile)
      }

      const isNew = editing === 'new'
      const url = isNew
        ? '/api/manager/products/'
        : `/api/manager/products/${editing}/`

      const response = await fetch(url, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.detail ?? `Сервер ответил ошибкой ${response.status}`)
      }

      await loadProducts()
      cancelEdit()
    } catch (error) {
      setError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (products === null) {
    return <p className="empty">Загрузка…</p>
  }

  return (
    <section className="details">
      <div className="manager-header">
        <h2>Товары</h2>
        <button type="button" onClick={startCreate}>
          Добавить товар
        </button>
      </div>

      {error && <p className="field-error">{error}</p>}

      {editing !== null && (
        <form className="checkout" onSubmit={handleSubmit}>
          <h3>{editing === 'new' ? 'Новый товар' : 'Редактировать товар'}</h3>

          <label>
            Название
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Категория
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="">— выберите —</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Цена
            <input
              name="price"
              type="number"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Остаток
            <input
              name="stock"
              type="number"
              value={form.stock}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Статус
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="in_stock">В наличии</option>
              <option value="out_of_stock">Нет в наличии</option>
              <option value="hidden">Скрыт</option>
            </select>
          </label>

          <label>
            Описание
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
            />
          </label>

          <label>
            Фото
            <input type="file" accept="image/*" onChange={handleFileChange} />
          </label>

          {imagePreview && (
            <img className="product-image" src={imagePreview} alt="Предпросмотр" />
          )}

          <div className="checkout-actions">
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Сохраняем…' : 'Сохранить'}
            </button>
            <button type="button" onClick={cancelEdit} disabled={isSubmitting}>
              Отмена
            </button>
          </div>
        </form>
      )}

      <table className="order-items manager-orders">
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>
                {product.image ? (
                  <img className="manager-thumb" src={product.image} alt="" />
                ) : (
                  '—'
                )}
              </td>
              <td>{product.title}</td>
              <td>{product.category_name}</td>
              <td>{formatPrice(product.price)}</td>
              <td>{product.stock} шт.</td>
              <td>{STATUS_LABELS[product.status] ?? product.status}</td>
              <td>
                <button type="button" onClick={() => startEdit(product)}>
                  Изменить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

export default ManagerProductsPage