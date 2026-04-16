import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AddTodo from '../../src/components/AddTodo'

describe('AddTodo', () => {
  it('renders an input field and Add button', () => {
    render(<AddTodo onAdd={() => {}} />)
    expect(screen.getByRole('textbox')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument()
  })

  it('calls onAdd with trimmed title when form is submitted', async () => {
    const onAdd = vi.fn()
    render(<AddTodo onAdd={onAdd} />)
    await userEvent.type(screen.getByRole('textbox'), '  Buy milk  ')
    await userEvent.click(screen.getByRole('button', { name: /add/i }))
    expect(onAdd).toHaveBeenCalledWith('Buy milk')
  })

  it('clears the input after successful submit', async () => {
    render(<AddTodo onAdd={() => {}} />)
    const input = screen.getByRole('textbox')
    await userEvent.type(input, 'Buy milk')
    await userEvent.click(screen.getByRole('button', { name: /add/i }))
    expect(input).toHaveValue('')
  })

  it('shows validation error when form is submitted with empty input', async () => {
    render(<AddTodo onAdd={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: /add/i }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('does not call onAdd when input is empty', async () => {
    const onAdd = vi.fn()
    render(<AddTodo onAdd={onAdd} />)
    await userEvent.click(screen.getByRole('button', { name: /add/i }))
    expect(onAdd).not.toHaveBeenCalled()
  })

  it('submits on Enter key press', async () => {
    const onAdd = vi.fn()
    render(<AddTodo onAdd={onAdd} />)
    const input = screen.getByRole('textbox')
    await userEvent.type(input, 'Buy milk')
    await userEvent.keyboard('{Enter}')
    expect(onAdd).toHaveBeenCalledWith('Buy milk')
  })
})
