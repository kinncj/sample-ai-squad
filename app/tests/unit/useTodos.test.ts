import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTodos } from '../../src/hooks/useTodos'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value }),
    clear: vi.fn(() => { store = {} }),
    removeItem: vi.fn((key: string) => { delete store[key] }),
  }
})()

Object.defineProperty(global, 'localStorage', { value: localStorageMock })

beforeEach(() => {
  localStorageMock.clear()
  vi.clearAllMocks()
})

describe('useTodos', () => {
  it('starts with empty list when localStorage is empty', () => {
    const { result } = renderHook(() => useTodos())
    expect(result.current.todos).toEqual([])
  })

  it('loads todos from localStorage on mount', () => {
    const stored = [
      { id: '1', title: 'Buy milk', completed: false, createdAt: '2026-04-16T00:00:00.000Z' },
    ]
    localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(stored))
    const { result } = renderHook(() => useTodos())
    expect(result.current.todos).toHaveLength(1)
    expect(result.current.todos[0].title).toBe('Buy milk')
  })

  it('adds a new todo with generated id', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('Buy milk') })
    expect(result.current.todos).toHaveLength(1)
    expect(result.current.todos[0].title).toBe('Buy milk')
    expect(result.current.todos[0].id).toBeTruthy()
    expect(result.current.todos[0].completed).toBe(false)
  })

  it('does not add a todo with empty title', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('') })
    expect(result.current.todos).toHaveLength(0)
  })

  it('does not add a todo with whitespace-only title', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('   ') })
    expect(result.current.todos).toHaveLength(0)
  })

  it('toggles a todo completed state', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('Buy milk') })
    const id = result.current.todos[0].id
    act(() => { result.current.toggleTodo(id) })
    expect(result.current.todos[0].completed).toBe(true)
    act(() => { result.current.toggleTodo(id) })
    expect(result.current.todos[0].completed).toBe(false)
  })

  it('deletes a todo by id', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('Buy milk') })
    act(() => { result.current.addTodo('Walk dog') })
    const id = result.current.todos[0].id
    act(() => { result.current.deleteTodo(id) })
    expect(result.current.todos).toHaveLength(1)
    expect(result.current.todos[0].title).toBe('Walk dog')
  })

  it('persists todos to localStorage after add', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('Buy milk') })
    expect(localStorageMock.setItem).toHaveBeenCalledWith('todos', expect.stringContaining('Buy milk'))
  })

  it('persists todos to localStorage after toggle', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('Buy milk') })
    const id = result.current.todos[0].id
    vi.clearAllMocks()
    act(() => { result.current.toggleTodo(id) })
    expect(localStorageMock.setItem).toHaveBeenCalled()
  })

  it('persists todos to localStorage after delete', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('Buy milk') })
    const id = result.current.todos[0].id
    vi.clearAllMocks()
    act(() => { result.current.deleteTodo(id) })
    expect(localStorageMock.setItem).toHaveBeenCalled()
  })
})
