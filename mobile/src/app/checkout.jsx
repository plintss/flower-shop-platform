import { useRouter } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'
import FormScreen from '../components/FormScreen.jsx'
import { createOrder } from '../api.js'
import { useCart } from '../context/CartContext.js'
import { colors } from '../theme.js'
import { formatPrice } from '../utils/format.js'

const initialForm = {
  full_name: '',
  phone: '',
  address: '',
  delivery_date: '',
  delivery_time: '',
  postcard_text: '',
}

export default function CheckoutScreen() {
  const router = useRouter()
  const { lines, total, clearCart } = useCart()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  function change(name) {
    return (value) => setForm((prev) => ({ ...prev, [name]: value }))
  }

  function validate() {
    const next = {}
    if (form.full_name.trim().length < 2) next.full_name = 'Укажите имя'
    const digits = form.phone.replace(/\D/g, '')
    if (digits.length < 10) next.phone = 'Укажите телефон (минимум 10 цифр)'
    if (form.address.trim().length < 5) next.address = 'Укажите адрес'
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.delivery_date)) {
      next.delivery_date = 'Дата в формате ГГГГ-ММ-ДД'
    }
    if (!/^\d{2}:\d{2}$/.test(form.delivery_time)) {
      next.delivery_time = 'Время в формате ЧЧ:ММ'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function submit() {
    if (lines.length === 0) {
      router.replace('/cart')
      return
    }
    if (!validate()) return

    setSubmitting(true)
    setSubmitError(null)
    try {
      const order = await createOrder({
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        delivery_date: form.delivery_date,
        delivery_time: form.delivery_time,
        postcard_text: form.postcard_text.trim(),
        items: lines.map((line) => ({
          product_id: line.productId,
          quantity: line.quantity,
        })),
      })
      clearCart()
      router.replace(`/orders/${order.id}?placed=1`)
    } catch (err) {
      setSubmitError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <FormScreen>
      <View style={styles.summary}>
        <Text style={styles.summaryText}>Товаров: {lines.length}</Text>
        <Text style={styles.summaryTotal}>{formatPrice(total)}</Text>
      </View>

      <Field
        label="Имя получателя *"
        value={form.full_name}
        onChangeText={change('full_name')}
        error={errors.full_name}
        autoComplete="name"
        textContentType="name"
      />
      <Field
        label="Телефон *"
        value={form.phone}
        onChangeText={change('phone')}
        error={errors.phone}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        placeholder="+7 900 123-45-67"
      />
      <Field
        label="Адрес доставки *"
        value={form.address}
        onChangeText={change('address')}
        error={errors.address}
        autoComplete="street-address"
        textContentType="fullStreetAddress"
      />
      <Field
        label="Дата доставки * (ГГГГ-ММ-ДД)"
        value={form.delivery_date}
        onChangeText={change('delivery_date')}
        error={errors.delivery_date}
        placeholder="2026-12-25"
      />
      <Field
        label="Время доставки * (ЧЧ:ММ)"
        value={form.delivery_time}
        onChangeText={change('delivery_time')}
        error={errors.delivery_time}
        placeholder="14:00"
      />
      <Field
        label="Текст открытки"
        value={form.postcard_text}
        onChangeText={change('postcard_text')}
        multiline
      />

      {submitError && <Text style={styles.error}>{submitError}</Text>}

      <Button title="Подтвердить заказ" onPress={submit} loading={submitting} />
    </FormScreen>
  )
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.card,
  },
  summaryText: { fontSize: 16, color: colors.muted },
  summaryTotal: { fontSize: 18, fontWeight: '700', color: colors.text },
  error: { color: colors.danger, fontSize: 15, textAlign: 'center' },
})