import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import HabitsPage from './pages/HabitsPage'
import InspirationPage from './pages/InspirationPage'
import { getTodayKey } from './utils/date'

const STORAGE_KEY = 'habit-tracker-habits-v2'
const THEME_KEY = 'habit-tracker-theme'

const defaultHabits = [
  {
    id: 1,
    title: 'Пить воду',
    category: 'Здоровье',
    goal: '8 стаканов',
    history: {
      [getTodayKey()]: true,
    },
  },
  {
    id: 2,
    title: 'Читать книгу',
    category: 'Обучение',
    goal: '20 страниц',
    history: {
      [getTodayKey(new Date(Date.now() - 86400000))]: true,
      [getTodayKey()]: true,
    },
  },
  {
    id: 3,
    title: 'Прогулка на улице',
    category: 'Самочувствие',
    goal: '30 минут',
    history: {
      [getTodayKey(new Date(Date.now() - 2 * 86400000))]: true,
    },
  },
]

const filterOptions = ['Все', 'Выполнено сегодня', 'Не выполнено сегодня']

function normalizeHabit(habit) {
  return {
    id: habit.id ?? Date.now(),
    title: habit.title ?? '',
    category: habit.category ?? '',
    goal: habit.goal ?? '',
    history: habit.history && typeof habit.history === 'object' ? habit.history : {},
  }
}

function migrateLegacyHabits(items) {
  const today = getTodayKey()

  return items.map((habit) => {
    if (habit && typeof habit === 'object' && 'history' in habit) {
      return normalizeHabit(habit)
    }

    return {
      id: habit.id,
      title: habit.title,
      category: habit.category,
      goal: habit.goal,
      history: habit.completed ? { [today]: true } : {},
    }
  })
}

function getInitialHabits() {
  try {
    const savedHabits = localStorage.getItem(STORAGE_KEY)
    const legacyHabits = localStorage.getItem('habit-tracker-habits')

    if (savedHabits) {
      const parsedHabits = JSON.parse(savedHabits)
      if (Array.isArray(parsedHabits)) {
        return migrateLegacyHabits(parsedHabits)
      }

      if (parsedHabits && Array.isArray(parsedHabits.habits)) {
        return migrateLegacyHabits(parsedHabits.habits)
      }
    }

    if (legacyHabits) {
      const parsedLegacyHabits = JSON.parse(legacyHabits)
      if (Array.isArray(parsedLegacyHabits)) {
        return migrateLegacyHabits(parsedLegacyHabits)
      }
    }

    return defaultHabits
  } catch {
    return defaultHabits
  }
}

function getInitialTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY)
    return savedTheme === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

function App() {
  const [habits, setHabits] = useState(getInitialHabits)
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('Все')
  const [currentDate, setCurrentDate] = useState(getTodayKey())
  const [theme, setTheme] = useState(getInitialTheme)
  const [editingHabitId, setEditingHabitId] = useState(null)
  const [formValues, setFormValues] = useState({
    title: '',
    category: '',
    goal: '',
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ habits }))
  }, [habits])

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme)
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    const updateDate = () => {
      setCurrentDate(getTodayKey())
    }

    const now = new Date()
    const nextMidnight = new Date(now)
    nextMidnight.setHours(24, 0, 0, 0)
    const timeoutId = window.setTimeout(updateDate, nextMidnight.getTime() - now.getTime() + 1000)

    return () => window.clearTimeout(timeoutId)
  }, [currentDate])

  const editingHabit = habits.find((habit) => habit.id === editingHabitId) || null

  const visibleHabits = useMemo(() => {
    return habits.filter((habit) => {
      const matchesSearch =
        habit.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        habit.category.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesFilter =
        filter === 'Все' ||
        (filter === 'Выполнено сегодня' && habit.history?.[currentDate]) ||
        (filter === 'Не выполнено сегодня' && !habit.history?.[currentDate])

      return matchesSearch && matchesFilter
    })
  }, [habits, searchTerm, filter, currentDate])

  function handleFormChange(event) {
    const { name, value } = event.target
    setFormValues((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    const trimmedTitle = formValues.title.trim()
    const trimmedCategory = formValues.category.trim()
    const trimmedGoal = formValues.goal.trim()

    if (!trimmedTitle || !trimmedCategory || !trimmedGoal) {
      return
    }

    if (editingHabit) {
      setHabits((current) =>
        current.map((habit) =>
          habit.id === editingHabit.id
            ? {
                ...habit,
                title: trimmedTitle,
                category: trimmedCategory,
                goal: trimmedGoal,
              }
            : habit
        )
      )
      setEditingHabitId(null)
    } else {
      setHabits((current) => [
        {
          id: Date.now(),
          title: trimmedTitle,
          category: trimmedCategory,
          goal: trimmedGoal,
          history: {},
        },
        ...current,
      ])
    }

    setFormValues({
      title: '',
      category: '',
      goal: '',
    })
  }

  function handleEdit(habit) {
    setEditingHabitId(habit.id)
    setFormValues({
      title: habit.title,
      category: habit.category,
      goal: habit.goal,
    })
  }

  function handleCancelEdit() {
    setEditingHabitId(null)
    setFormValues({
      title: '',
      category: '',
      goal: '',
    })
  }

  function handleDelete(id) {
    setHabits((current) => current.filter((habit) => habit.id !== id))
    if (editingHabitId === id) {
      handleCancelEdit()
    }
  }

  function handleToggleTheme() {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }

  function handleToggleDate(id, dateKey) {
    setHabits((current) =>
      current.map((habit) =>
        habit.id === id
          ? {
              ...habit,
              history: habit.history?.[dateKey]
                ? Object.fromEntries(
                    Object.entries(habit.history || {}).filter(([key]) => key !== dateKey)
                  )
                : {
                    ...(habit.history || {}),
                    [dateKey]: true,
                  },
            }
          : habit
      )
    )
  }

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Header theme={theme} onToggleTheme={handleToggleTheme} />
        <main className="layout">
          <Routes>
            <Route
              path="/"
              element={
                <HabitsPage
                  habits={habits}
                  searchTerm={searchTerm}
                  filter={filter}
                  filterOptions={filterOptions}
                  formValues={formValues}
                  editingHabit={editingHabit}
                  currentDate={currentDate}
                  onSearchChange={setSearchTerm}
                  onFilterChange={setFilter}
                  onFormChange={handleFormChange}
                  onSubmit={handleSubmit}
                  onCancelEdit={handleCancelEdit}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onToggleDate={handleToggleDate}
                  visibleHabits={visibleHabits}
                />
              }
            />
            <Route path="/inspiration" element={<InspirationPage theme={theme} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
