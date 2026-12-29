import AsyncStorage from "@react-native-async-storage/async-storage"
import { createContext, useContext, useEffect, useState } from "react"
import { darkTheme, lightTheme } from "../theme"

const THEME_STORAGE_KEY = "theme"
const ThemeContext = createContext()

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(true)

  useEffect(() => {
    async function loadSavedTheme() {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY)
        if (savedTheme === "light") setIsDark(false)
        if (savedTheme === "dark") setIsDark(true)
      } catch {
        // Keep default dark theme if storage cannot be read
      }
    }
    loadSavedTheme()
  }, [])

  function toggleTheme() {
    setIsDark((previousIsDark) => {
      const nextIsDark = !previousIsDark
      AsyncStorage.setItem(THEME_STORAGE_KEY, nextIsDark ? "dark" : "light").catch(
        () => {}
      )
      return nextIsDark
    })
  }

  const colors = isDark ? darkTheme : lightTheme

  return (
    <ThemeContext.Provider value={{ isDark, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
