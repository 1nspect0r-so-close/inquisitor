'use client'

import { useCallback, useEffect, useState } from 'react'

export function useLocalStorage(
  key: string,
  initialValue: string,
): [string, (value: string) => void] {
  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    const storedValue = window.localStorage.getItem(key)
    if (storedValue !== null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Hydrate persisted client state after mount.
      setValue(storedValue)
    }
  }, [key])

  const updateValue = useCallback(
    (nextValue: string) => {
      window.localStorage.setItem(key, nextValue)
      setValue(nextValue)
    },
    [key],
  )

  return [value, updateValue]
}
