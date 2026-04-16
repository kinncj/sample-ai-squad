import { useState } from 'react'

interface AddTodoProps {
  onAdd: (title: string) => void
}

export default function AddTodo({ onAdd }: AddTodoProps) {
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError('Title cannot be empty')
      return
    }
    onAdd(trimmed)
    setTitle('')
    setError('')
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a new todo..."
        aria-label="New todo title"
      />
      <button type="submit">Add</button>
      {error && <span role="alert">{error}</span>}
    </form>
  )
}
