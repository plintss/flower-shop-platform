import { useState } from 'react'
import { formatPrice } from '../utils/format.js'

const initialForm = {
  full_name: '',
  phone: '',
  address: '',
  delivery_date: '',
  delivery_time: '',
  postcard_text: '',
}

function CheckoutForm({ total, isSubmitting, submitError, onSubmit, onCancel }) {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function validate() {
    const next = {}

    if (form.full_name.trim().length < 2) {
      next.full_name = 'Укажите имя'
    }

    const digits = form.phone.replace(/\D/g, '')
    if (digits.length < 10) {
      next.phone = 'Укажите телефон (минимум 10 цифр)'
    }

    if (form.address.trim().length < 5) {
      next.address = 'Укажите адрес доставки'
    }

    if (!form.delivery_date) {
      next.delivery_date = 'Выберите дату доставки'
    }

    if (!form.delivery_time) {
      next.delivery_time = 'Выберите время доставки'
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (!validate()) {
      return
    }

    onSubmit({
      full_name: form.full_name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      delivery_date: form.delivery_date,
      delivery_time: form.delivery_time,
      postcard_text: form.postcard_text.trim(),
    })
  }

  return (
    <form className="checkout" onSubmit={handleSubmit} noValidate>
      <h2>Оформление заказа</h2>

      <label>
        Имя получателя
        <input
          name="full_name"
          type="text"
          value={form.full_name}
          onChange={handleChange}
        />
      </label>
      {errors.full_name && <p className="field-error">{errors.full_name}</p>}

      <label>
        Телефон
        <input
          name="phone"
          type="tel"
          value={form.phone}
          onChange={handleChange}
        />
      </label>
      {errors.phone && <p className="field-error">{errors.phone}</p>}

      <label>
        Адрес доставки
        <input
          name="address"
          type="text"
          value={form.address}
          onChange={handleChange}
        />
      </label>
      {errors.address && <p className="field-error">{errors.address}</p>}

      <label>
        Дата доставки
        <input
          name="delivery_date"
          type="date"
          value={form.delivery_date}
          onChange={handleChange}
        />
      </label>
      {errors.delivery_date && (
        <p className="field-error">{errors.delivery_date}</p>
      )}

      <label>
        Время доставки
        <input
          name="delivery_time"
          type="time"
          value={form.delivery_time}
          onChange={handleChange}
        />
      </label>
      {errors.delivery_time && (
        <p className="field-error">{errors.delivery_time}</p>
      )}

      <label>
        Текст открытки (необязательно)
        <input
          name="postcard_text"
          type="text"
          maxLength={200}
          value={form.postcard_text}
          onChange={handleChange}
        />
      </label>

      <p className="checkout-total">К оплате: {formatPrice(total)}</p>

      {submitError && (
        <p className="field-error">Не удалось оформить заказ: {submitError}</p>
      )}

      <div className="checkout-actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Отправка…' : 'Подтвердить заказ'}
        </button>
        <button type="button" onClick={onCancel} disabled={isSubmitting}>
          Назад
        </button>
      </div>
    </form>
  )
}

export default CheckoutForm