import { useEffect, useState } from 'react'

const API_URL = 'https://dummyjson.com/quotes/random'

function InspirationPage() {
  const [quote, setQuote] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshIndex, setRefreshIndex] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadQuote() {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(API_URL, { signal: controller.signal })
        if (!response.ok) {
          throw new Error('Не удалось загрузить совет дня')
        }

        const data = await response.json()
        setQuote(data)
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError('Не удалось получить данные из API. Попробуйте обновить страницу.')
        }
      } finally {
        setLoading(false)
      }
    }

    loadQuote()

    return () => controller.abort()
  }, [refreshIndex])

  return (
    <section className="panel hero-panel api-page">
      <div>
        <p className="eyebrow">Работа с API</p>
        <h1>Совет дня</h1>
        <p className="lead">
          На этой странице данные подгружаются через `fetch` из публичного API, чтобы в проекте была реальная работа с сервером.
        </p>
      </div>

      <div className="api-card">
        {loading ? <p>Загрузка совета...</p> : null}
        {error ? <p className="api-error">{error}</p> : null}
        {quote && !loading && !error ? (
          <>
            <blockquote className="api-quote">"{quote.quote}"</blockquote>
            <p className="api-author">— {quote.author}</p>
          </>
        ) : null}

        <button
          type="button"
          className="primary-button"
          onClick={() => setRefreshIndex((value) => value + 1)}
        >
          Получить новый совет
        </button>
      </div>
    </section>
  )
}

export default InspirationPage
