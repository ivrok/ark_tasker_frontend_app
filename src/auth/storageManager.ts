/**
 * Абстракция для работы с хранилищем
 * Позволяет легко менять подход (localStorage, sessionStorage, IndexedDB и т.д.)
 */

type StorageAdapter = {
  get: (key: string) => string | null
  set: (key: string, value: string) => void
  remove: (key: string) => void
}

// Реализация через localStorage
const localStorageAdapter: StorageAdapter = {
  get: (key: string) => {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set: (key: string, value: string) => {
    try {
      localStorage.setItem(key, value)
    } catch {
      // Ignore errors
    }
  },
  remove: (key: string) => {
    try {
      localStorage.removeItem(key)
    } catch {
      // Ignore errors
    }
  },
}

// Можно легко заменить на другой адаптер
let currentAdapter: StorageAdapter = localStorageAdapter

export const setStorageAdapter = (adapter: StorageAdapter) => {
  currentAdapter = adapter
}

export const storage = {
  get: (key: string) => currentAdapter.get(key),
  set: (key: string, value: string) => currentAdapter.set(key, value),
  remove: (key: string) => currentAdapter.remove(key),
}
