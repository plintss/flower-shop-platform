import { Link } from 'react-router'

function NotFoundPage() {
  return (
    <div>
      <h2>Страница не найдена</h2>
      <p>Такого адреса в магазине нет.</p>
      <Link to="/">Перейти в каталог</Link>
    </div>
  )
}

export default NotFoundPage