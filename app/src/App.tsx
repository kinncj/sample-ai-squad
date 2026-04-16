import AddTodo from './components/AddTodo'
import TodoList from './components/TodoList'
import { useTodos } from './hooks/useTodos'

export default function App() {
  const { todos, addTodo, toggleTodo, deleteTodo } = useTodos()

  return (
    <div>
      <h1>Todo App</h1>
      <AddTodo onAdd={addTodo} />
      <TodoList todos={todos} onToggle={toggleTodo} onDelete={deleteTodo} />
    </div>
  )
}
