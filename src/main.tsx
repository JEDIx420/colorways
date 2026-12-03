import { Component, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './styles/book.css'
import './styles/sheet.css'

class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main>
        <h1>The book couldn’t open.</h1>
        <p>
          <a href="./">Reload Colorways</a> or explore{' '}
          <a href="https://en.seigensha.com/books/978-4-86152-247-5/">Sanzo Wada’s book</a> and{' '}
          <a href="https://github.com/mattdesl/dictionary-of-colour-combinations">the digital data</a>.
        </p>
      </main>
    )
  }
}

createRoot(document.getElementById('root')!).render(
  <Boundary>
    <App />
  </Boundary>,
)
