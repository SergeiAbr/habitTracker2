import Stats from '../components/Stats'
import HabitForm from '../components/HabitForm'
import SearchBar from '../components/SearchBar'
import Filters from '../components/Filters'
import HabitList from '../components/HabitList'
import EmptyState from '../components/EmptyState'
import { formatFullDate } from '../utils/date'

function HabitsPage({
  habits,
  searchTerm,
  filter,
  filterOptions,
  formValues,
  editingHabit,
  currentDate,
  onSearchChange,
  onFilterChange,
  onFormChange,
  onSubmit,
  onCancelEdit,
  onEdit,
  onDelete,
  onToggleDate,
  visibleHabits,
}) {
  return (
    <>
      <section className="panel hero-panel">
        <div>
          <p className="eyebrow">Мини-проект на React</p>
          <h1>Трекер привычек</h1>
          <p className="lead">
            Отслеживайте привычки по дням, смотрите историю за последние 30 дней, ищите их по названию или категории и управляйте списком через редактирование и удаление.
          </p>
          <p className="today-label">Сегодня: {formatFullDate(new Date())}</p>
        </div>
        <Stats habits={habits} />
      </section>

      <section className="grid">
        <div className="panel">
          <HabitForm
            formValues={formValues}
            editingHabit={editingHabit}
            onChange={onFormChange}
            onSubmit={onSubmit}
            onCancel={onCancelEdit}
          />
        </div>

        <div className="panel">
          <div className="toolbar">
            <SearchBar searchTerm={searchTerm} onSearchChange={onSearchChange} />
            <Filters filter={filter} filters={filterOptions} onFilterChange={onFilterChange} />
          </div>

          {visibleHabits.length > 0 ? (
            <HabitList
              habits={visibleHabits}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleDate={onToggleDate}
              currentDate={currentDate}
            />
          ) : (
            <EmptyState
              hasHabits={habits.length > 0}
              searchTerm={searchTerm}
              filter={filter}
            />
          )}
        </div>
      </section>
    </>
  )
}

export default HabitsPage
