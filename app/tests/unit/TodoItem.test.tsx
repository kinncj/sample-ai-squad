import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TodoItem from '../../src/components/TodoItem'
import type { Todo } from '../../src/types/todo'

const makeTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: '1',
  title: 'Buy milk',
  completed: false,
  createdAt: '2026-04-16T00:00:00.000Z',
  ...overrides,
})

describe('TodoItem', () => {
  it('renders todo title', () => {
    render(<TodoItem todo={makeTodo()} onToggle={() => {}} onDelete={() => {}} />)
    expect(screen.getByTestId('todo-title')).toHaveTextContent('Buy milk')
  })

  it('renders a checked checkbox when todo is completed', () => {
    render(<TodoItem todo={makeTodo({ completed: true })} onToggle={() => {}} onDelete={() => {}} />)
    expect(screen.getByRole('checkbox')).toBeChecked()
  })

  it('renders an unchecked checkbox when todo is incomplete', () => {
    render(<TodoItem todo={makeTodo({ completed: false })} onToggle={() => {}} onDelete={() => {}} />)
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })

  it('calls onToggle when checkbox is clicked', async () => {
    const onToggle = vi.fn()
    render(<TodoItem todo={makeTodo({ id: 'abc' })} onToggle={onToggle} onDelete={() => {}} />)
    await userEvent.click(screen.getByRole('checkbox'))
    expect(onToggle).toHaveBeenCalledWith('abc')
  })

  it('calls onDelete when delete button is clicked', async () => {
    const onDelete = vi.fn()
    render(<TodoItem todo={makeTodo({ id: 'abc' })} onToggle={() => {}} onDelete={onDelete} />)
    await userEvent.click(screen.getByRole('button', { name: /delete/i }))
    expect(onDelete).toHaveBeenCalledWith('abc')
  })

  it('applies strikethrough style when todo is completed', () => {
    render(<TodoItem todo={makeTodo({ completed: true })} onToggle={() => {}} onDelete={() => {}} />)
    const title = screen.getByTestId('todo-title')
    expect(title).toHaveStyle({ textDecoration: 'line-through' })
  })
})
