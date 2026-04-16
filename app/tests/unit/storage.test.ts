import { describe, it, expect, beforeEach, vi } from 'vitest'
import { loadTodos, saveTodos } from '../../src/domain/storage'
import type { Todo } from '../../src/types/todo'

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

const makeTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: '1',
  title: 'Buy milk',
  completed: false,
  createdAt: '2026-04-16T00:00:00.000Z',
  ...overrides,
})

describe('loadTodos', () => {
  it('returns empty array when localStorage is empty', () => {
    expect(loadTodos()).toEqual([])
  })

  it('returns parsed todos when localStorage has data', () => {
    const todos = [makeTodo()]
    localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(todos))
    expect(loadTodos()).toEqual(todos)
  })

  it('returns empty array on JSON parse error', () => {
    localStorageMock.getItem.mockReturnValueOnce('not-valid-json')
    expect(loadTodos()).toEqual([])
  })
})

describe('saveTodos', () => {
  it('saves todos as JSON string to localStorage', () => {
    const todos = [makeTodo()]
    saveTodos(todos)
    expect(localStorageMock.setItem).toHaveBeenCalledWith('todos', JSON.stringify(todos))
  })

  it('round-trips loadTodos after saveTodos', () => {
    const todos = [makeTodo({ title: 'Walk dog' })]
    saveTodos(todos)
    // simulate the save being in the store
    localStorageMock.getItem.mockReturnValueOnce(localStorageMock.setItem.mock.calls[0][1])
    expect(loadTodos()).toEqual(todos)
  })
})
