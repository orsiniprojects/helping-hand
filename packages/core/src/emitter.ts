export type Listener<T> = (value: T) => void

export function createEmitter<T>() {
  const listeners = new Set<Listener<T>>()
  return {
    emit(value: T) {
      for (const fn of [...listeners]) fn(value)
    },
    subscribe(fn: Listener<T>) {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
    clear() {
      listeners.clear()
    },
  }
}
