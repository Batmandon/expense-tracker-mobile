import AsyncStorage from "@react-native-async-storage/async-storage"
import { createContext, useContext, useEffect, useState } from "react"

const TRANSACTIONS_STORAGE_KEY = "transactions"
const TransactionContext = createContext()

export function TransactionProvider({ children }) {
  const [transactions, setTransactions] = useState([])
  const [isLoaded, setIsLoaded] = useState(false)

  // AsyncStorage is asynchronous on mobile (unlike sync localStorage on web)
  useEffect(() => {
    async function loadTransactions() {
      try {
        const savedData = await AsyncStorage.getItem(TRANSACTIONS_STORAGE_KEY)
        if (savedData) {
          setTransactions(JSON.parse(savedData))
        }
      } catch {
        setTransactions([])
      } finally {
        setIsLoaded(true)
      }
    }
    loadTransactions()
  }, [])

  // Only save back after initial load finishes so empty [] never overwrites real data
  useEffect(() => {
    if (!isLoaded) return
    AsyncStorage.setItem(
      TRANSACTIONS_STORAGE_KEY,
      JSON.stringify(transactions)
    ).catch(() => {})
  }, [transactions, isLoaded])

  const income = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((runningTotal, transaction) => runningTotal + transaction.amount, 0)

  const expenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((runningTotal, transaction) => runningTotal + transaction.amount, 0)

  function saveTransaction({ id, title, amount, category, type, date }) {
    if (id !== null && id !== undefined) {
      setTransactions((previousTransactions) =>
        previousTransactions.map((transaction) =>
          transaction.id === id
            ? { ...transaction, title, amount, category, type, date }
            : transaction
        )
      )
      return
    }

    const newTransaction = {
      id: Date.now(),
      title,
      amount,
      category,
      type,
      date,
    }
    setTransactions((previousTransactions) => [
      ...previousTransactions,
      newTransaction,
    ])
  }

  function deleteTransaction(transactionId) {
    setTransactions((previousTransactions) =>
      previousTransactions.filter(
        (transaction) => transaction.id !== transactionId
      )
    )
  }

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        isLoaded,
        income,
        expenses,
        saveTransaction,
        deleteTransaction,
      }}
    >
      {children}
    </TransactionContext.Provider>
  )
}

export function useTransactions() {
  return useContext(TransactionContext)
}
