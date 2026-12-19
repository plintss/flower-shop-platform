import { Component } from 'react'

class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Ошибка в компоненте:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="details">
          <h2>Что-то пошло не так</h2>
          <p>Попробуйте обновить страницу или вернуться на главную.</p>
          <a href="/">На главную</a>
        </section>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary