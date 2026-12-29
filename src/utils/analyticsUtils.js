const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

export const CATEGORY_COLORS = [
  "#6366f1",
  "#f97316",
  "#10b981",
  "#ec4899",
  "#06b6d4",
  "#eab308",
  "#8b5cf6",
  "#ef4444",
  "#14b8a6",
  "#84cc16",
]

export const CATEGORY_SUGGESTIONS = {
  expense: [
    "Food",
    "Groceries",
    "Rent",
    "Bills",
    "Shopping",
    "Travel",
    "Health",
    "Entertainment",
    "Other",
  ],
  income: [
    "Salary",
    "Business",
    "Freelance",
    "Investment",
    "Gift",
    "Other",
  ],
}

export function formatCurrency(amount) {
  return `₹${Number(amount).toFixed(2)}`
}

export function getTodayDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function isValidDateString(dateString) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return false
  const [year, month, day] = dateString.split("-").map(Number)
  const parsedDate = new Date(year, month - 1, day)
  return (
    parsedDate.getFullYear() === year &&
    parsedDate.getMonth() === month - 1 &&
    parsedDate.getDate() === day
  )
}

function parseLocalDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number)
  return new Date(year, month - 1, day)
}

function toDateString(dateObject) {
  const year = dateObject.getFullYear()
  const month = String(dateObject.getMonth() + 1).padStart(2, "0")
  const day = String(dateObject.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

// Returns Monday's YYYY-MM-DD for the week containing dateString
export function getWeekStart(dateString) {
  const dateObject = parseLocalDate(dateString)
  const dayIndex = dateObject.getDay() // 0 = Sun, 1 = Mon ... 6 = Sat
  const daysFromMonday = dayIndex === 0 ? -6 : 1 - dayIndex
  dateObject.setDate(dateObject.getDate() + daysFromMonday)
  return toDateString(dateObject)
}

export function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split("-").map(Number)
  return `${MONTH_NAMES[month - 1]} ${year}`
}

export function formatWeekLabel(weekStartString) {
  const startDate = parseLocalDate(weekStartString)
  const endDate = new Date(startDate)
  endDate.setDate(startDate.getDate() + 6)
  return `${startDate.getDate()} ${MONTH_NAMES[startDate.getMonth()]} - ${endDate.getDate()} ${MONTH_NAMES[endDate.getMonth()]}`
}

export function getDaysInMonth(monthKey) {
  const [year, month] = monthKey.split("-").map(Number)
  return new Date(year, month, 0).getDate()
}

export function buildCategoryData(filteredTransactions, transactionType) {
  const matchingTransactions = filteredTransactions.filter(
    (transaction) => transaction.type === transactionType
  )

  const totalsByCategory = new Map()

  for (const transaction of matchingTransactions) {
    const displayCategory = (transaction.category || "Other").trim()
    const normalizedKey = displayCategory.toLowerCase()

    if (!totalsByCategory.has(normalizedKey)) {
      totalsByCategory.set(normalizedKey, {
        name: displayCategory,
        value: 0,
      })
    }

    totalsByCategory.get(normalizedKey).value += transaction.amount
  }

  const categoryEntries = Array.from(totalsByCategory.values()).sort(
    (firstCategory, secondCategory) =>
      secondCategory.value - firstCategory.value
  )

  const totalAmount = categoryEntries.reduce(
    (runningTotal, entry) => runningTotal + entry.value,
    0
  )

  return categoryEntries.map((entry, index) => ({
    ...entry,
    percentage: totalAmount > 0 ? (entry.value / totalAmount) * 100 : 0,
    color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
  }))
}

export function buildChartData(
  filteredTransactions,
  activeTab,
  selectedYear,
  selectedMonth,
  selectedWeek
) {
  if (activeTab === "week" && selectedWeek) {
    const startDate = parseLocalDate(selectedWeek)
    const buckets = DAY_NAMES.map((label, dayOffset) => {
      const bucketDate = new Date(startDate)
      bucketDate.setDate(startDate.getDate() + dayOffset)
      return { key: toDateString(bucketDate), label, income: 0, expenses: 0 }
    })

    const bucketByDate = Object.fromEntries(
      buckets.map((bucket) => [bucket.key, bucket])
    )
    for (const transaction of filteredTransactions) {
      if (bucketByDate[transaction.date]) {
        if (transaction.type === "income") {
          bucketByDate[transaction.date].income += transaction.amount
        } else {
          bucketByDate[transaction.date].expenses += transaction.amount
        }
      }
    }
    return buckets
  }

  if (activeTab === "month" && selectedMonth) {
    const totalDays = getDaysInMonth(selectedMonth)
    const buckets = Array.from({ length: totalDays }, (_, dayIndex) => {
      const day = String(dayIndex + 1).padStart(2, "0")
      return {
        key: `${selectedMonth}-${day}`,
        label: String(dayIndex + 1),
        income: 0,
        expenses: 0,
      }
    })

    const bucketByDate = Object.fromEntries(
      buckets.map((bucket) => [bucket.key, bucket])
    )
    for (const transaction of filteredTransactions) {
      if (bucketByDate[transaction.date]) {
        if (transaction.type === "income") {
          bucketByDate[transaction.date].income += transaction.amount
        } else {
          bucketByDate[transaction.date].expenses += transaction.amount
        }
      }
    }
    return buckets
  }

  if (activeTab === "year" && selectedYear) {
    const buckets = MONTH_NAMES.map((label, monthIndex) => {
      const month = String(monthIndex + 1).padStart(2, "0")
      return { key: `${selectedYear}-${month}`, label, income: 0, expenses: 0 }
    })

    const bucketByMonth = Object.fromEntries(
      buckets.map((bucket) => [bucket.key, bucket])
    )
    for (const transaction of filteredTransactions) {
      const monthKey = transaction.date.slice(0, 7)
      if (bucketByMonth[monthKey]) {
        if (transaction.type === "income") {
          bucketByMonth[monthKey].income += transaction.amount
        } else {
          bucketByMonth[monthKey].expenses += transaction.amount
        }
      }
    }
    return buckets
  }

  const bucketsByYear = {}
  for (const transaction of filteredTransactions) {
    const year = transaction.date.slice(0, 4)
    if (!bucketsByYear[year]) {
      bucketsByYear[year] = { key: year, label: year, income: 0, expenses: 0 }
    }
    if (transaction.type === "income") {
      bucketsByYear[year].income += transaction.amount
    } else {
      bucketsByYear[year].expenses += transaction.amount
    }
  }

  return Object.values(bucketsByYear).sort((firstYear, secondYear) =>
    firstYear.key.localeCompare(secondYear.key)
  )
}
