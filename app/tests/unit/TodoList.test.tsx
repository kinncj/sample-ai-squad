import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import TodoList from '../../src/components/TodoList'
import type { Todo } from '../../src/types/todo'

const makeTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: '1',
  title: 'Buy milk',
  completed: false,
  createdAt: '2026-04-16T00:00:00.000Z',
  ...overrides,
})

describe('TodoList', () => {
  it('renders a list of todo items', () => {
    const todos: Todo[] = [
      makeTodo({ id: '1', title: 'Buy milk' }),
      makeTodo({ id: '2', title: 'Walk dog' }),
    ]
    render(<TodoList todos={todos} onToggle={() => {}} onDelete={() => {}} />)
    expect(screen.getByText('Buy milk')).toBeInTheDocument()
    expect(screen.getByText('Walk dog')).toBeInTheDocument()
  })

  it('renders empty state when todos array is empty', () => {
    render(<TodoList todos={[]} onToggle={() => {}} onDelete={() => {}} />)
    expect(screen.getByTestId('empty-state')).toBeInTheDocument()
  })

  it('shows empty state prompt text', () => {
    render(<TodoList todos={[]} onToggle={() => {}} onDelete={() => {}} />)
    expect(screen.getByText(/no todos yet/i)).toBeInTheDocument()
  })
})
