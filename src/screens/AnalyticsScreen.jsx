import { useMemo, useState } from "react"
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import BarChartCard from "../components/BarChartCard"
import DonutChartCard from "../components/DonutChartCard"
import { useTheme } from "../context/ThemeContext"
import { useTransactions } from "../context/TransactionContext"
import {
  buildCategoryData,
  buildChartData,
  formatCurrency,
  formatMonthLabel,
  formatWeekLabel,
  getDaysInMonth,
  getWeekStart,
} from "../utils/analyticsUtils"

const TABS = [
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "year", label: "Year" },
  { id: "all", label: "All Time" },
]

function StatCard({ title, value, subtitle, valueColor }) {
  const { colors } = useTheme()
  return (
    <View
      style={[
        styles.statCard,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.statLabel, { color: colors.textMuted }]}>
        {title}
      </Text>
      <Text
        style={[styles.statValue, { color: valueColor || colors.text }]}
        numberOfLines={1}
      >
        {value}
      </Text>
      <Text
        style={[styles.statSub, { color: colors.textMuted }]}
        numberOfLines={1}
      >
        {subtitle}
      </Text>
    </View>
  )
}

function PeriodChips({ options, activeValue, onSelect, formatLabel }) {
  const { colors } = useTheme()
  if (options.length === 0) return null

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.periodChipsRow}
    >
      {options.map((option) => {
        const isSelected = option === activeValue
        return (
          <Pressable
            key={option}
            onPress={() => onSelect(option)}
            style={[
              styles.periodChip,
              {
                backgroundColor: isSelected
                  ? colors.primary
                  : colors.surface,
                borderColor: isSelected ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.periodChipText,
                {
                  color: isSelected ? colors.primaryText : colors.textMuted,
                },
              ]}
            >
              {formatLabel ? formatLabel(option) : option}
            </Text>
          </Pressable>
        )
      })}
    </ScrollView>
  )
}

export default function AnalyticsScreen() {
  const { colors } = useTheme()
  const { transactions } = useTransactions()

  const datedTransactions = useMemo(
    () => transactions.filter((transaction) => Boolean(transaction.date)),
    [transactions]
  )

  const [activeTab, setActiveTab] = useState("month")
  const [selectedYear, setSelectedYear] = useState("")
  const [selectedMonth, setSelectedMonth] = useState("")
  const [selectedWeek, setSelectedWeek] = useState("")
  const [categoryView, setCategoryView] = useState("expense")

  const availableYears = useMemo(() => {
    const years = new Set(
      datedTransactions.map((transaction) => transaction.date.slice(0, 4))
    )
    return Array.from(years).sort((firstYear, secondYear) =>
      secondYear.localeCompare(firstYear)
    )
  }, [datedTransactions])

  const activeYear = availableYears.includes(selectedYear)
    ? selectedYear
    : availableYears[0] || ""

  const availableMonths = useMemo(() => {
    if (!activeYear) return []
    const months = new Set(
      datedTransactions
        .filter((transaction) => transaction.date.startsWith(activeYear))
        .map((transaction) => transaction.date.slice(0, 7))
    )
    return Array.from(months).sort((firstMonth, secondMonth) =>
      secondMonth.localeCompare(firstMonth)
    )
  }, [datedTransactions, activeYear])

  const activeMonth = availableMonths.includes(selectedMonth)
    ? selectedMonth
    : availableMonths[0] || ""

  const availableWeeks = useMemo(() => {
    if (!activeYear) return []
    const weeks = new Set(
      datedTransactions
        .filter((transaction) => transaction.date.startsWith(activeYear))
        .map((transaction) => getWeekStart(transaction.date))
    )
    return Array.from(weeks).sort((firstWeek, secondWeek) =>
      secondWeek.localeCompare(firstWeek)
    )
  }, [datedTransactions, activeYear])

  const activeWeek = availableWeeks.includes(selectedWeek)
    ? selectedWeek
    : availableWeeks[0] || ""

  function handleYearChange(year) {
    setSelectedYear(year)
    setSelectedMonth("")
    setSelectedWeek("")
  }

  const filteredTransactions = useMemo(() => {
    if (activeTab === "all") return datedTransactions
    if (activeTab === "year") {
      return datedTransactions.filter((transaction) =>
        transaction.date.startsWith(activeYear)
      )
    }
    if (activeTab === "month") {
      return datedTransactions.filter((transaction) =>
        transaction.date.startsWith(activeMonth)
      )
    }
    return datedTransactions.filter(
      (transaction) => getWeekStart(transaction.date) === activeWeek
    )
  }, [datedTransactions, activeTab, activeYear, activeMonth, activeWeek])

  const totalIncome = filteredTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((runningTotal, transaction) => runningTotal + transaction.amount, 0)

  const totalExpenses = filteredTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((runningTotal, transaction) => runningTotal + transaction.amount, 0)

  const netSavings = totalIncome - totalExpenses
  const savingsRate =
    totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0

  const biggestExpense = useMemo(() => {
    const expenses = filteredTransactions.filter(
      (transaction) => transaction.type === "expense"
    )
    if (expenses.length === 0) return null
    return expenses.reduce((largestExpense, expense) =>
      expense.amount > largestExpense.amount ? expense : largestExpense
    )
  }, [filteredTransactions])

  const biggestIncome = useMemo(() => {
    const incomes = filteredTransactions.filter(
      (transaction) => transaction.type === "income"
    )
    if (incomes.length === 0) return null
    return incomes.reduce((largestIncome, income) =>
      income.amount > largestIncome.amount ? income : largestIncome
    )
  }, [filteredTransactions])

  const avgSpend = useMemo(() => {
    if (totalExpenses === 0) {
      return {
        value: 0,
        label:
          activeTab === "week" || activeTab === "month"
            ? "Per day"
            : "Per month",
      }
    }
    if (activeTab === "week") {
      return { value: totalExpenses / 7, label: "Per day (7 days)" }
    }
    if (activeTab === "month" && activeMonth) {
      const days = getDaysInMonth(activeMonth)
      return { value: totalExpenses / days, label: `Per day (${days} days)` }
    }
    if (activeTab === "year") {
      return { value: totalExpenses / 12, label: "Per month (12 months)" }
    }
    const activeMonths =
      new Set(
        filteredTransactions.map((transaction) => transaction.date.slice(0, 7))
      ).size || 1
    return {
      value: totalExpenses / activeMonths,
      label: `Per month (${activeMonths} active)`,
    }
  }, [totalExpenses, activeTab, activeMonth, filteredTransactions])

  const chartData = useMemo(
    () =>
      buildChartData(
        filteredTransactions,
        activeTab,
        activeYear,
        activeMonth,
        activeWeek
      ),
    [filteredTransactions, activeTab, activeYear, activeMonth, activeWeek]
  )

  const categoryData = useMemo(
    () => buildCategoryData(filteredTransactions, categoryView),
    [filteredTransactions, categoryView]
  )

  const topCategory = categoryData[0] || null

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.heading, { color: colors.text }]}>Analytics</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Track your income, expenses, and category trends.
        </Text>
      </View>

      {/* Filter Tabs */}
      <View
        style={[
          styles.tabsContainer,
          { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
        ]}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <Pressable
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={[
                styles.tabButton,
                isActive && { backgroundColor: colors.surface },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: isActive ? colors.text : colors.textMuted },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          )
        })}
      </View>

      {/* Linked Period Chips */}
      {activeTab !== "all" && availableYears.length > 0 && (
        <View style={styles.periodSection}>
          <PeriodChips
            options={availableYears}
            activeValue={activeYear}
            onSelect={handleYearChange}
          />
          {activeTab === "month" && (
            <PeriodChips
              options={availableMonths}
              activeValue={activeMonth}
              onSelect={setSelectedMonth}
              formatLabel={formatMonthLabel}
            />
          )}
          {activeTab === "week" && (
            <PeriodChips
              options={availableWeeks}
              activeValue={activeWeek}
              onSelect={setSelectedWeek}
              formatLabel={formatWeekLabel}
            />
          )}
        </View>
      )}

      {/* 4 Insight Cards */}
      <View style={styles.gridRow}>
        <StatCard
          title="Total Income"
          value={`+${formatCurrency(totalIncome)}`}
          subtitle="Earned in period"
          valueColor={colors.income}
        />
        <StatCard
          title="Total Expenses"
          value={`-${formatCurrency(totalExpenses)}`}
          subtitle="Spent in period"
          valueColor={colors.expense}
        />
      </View>
      <View style={styles.gridRow}>
        <StatCard
          title="Net Savings"
          value={`${netSavings >= 0 ? "+" : "-"}${formatCurrency(
            Math.abs(netSavings)
          )}`}
          subtitle="Income minus expenses"
          valueColor={netSavings >= 0 ? colors.income : colors.expense}
        />
        <StatCard
          title="Savings Rate"
          value={`${savingsRate.toFixed(1)}%`}
          subtitle={
            totalIncome > 0 ? "Of income saved" : "Add income first"
          }
          valueColor={savingsRate >= 0 ? colors.text : colors.expense}
        />
      </View>

      {/* Bar Chart Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.cardTitle, { color: colors.text }]}>
          Income vs Expenses
        </Text>
        {filteredTransactions.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            No transactions for this period.
          </Text>
        ) : (
          <BarChartCard chartData={chartData} />
        )}
      </View>

      {/* Category Breakdown Donut Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.categoryHeader}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Category Breakdown
          </Text>
          <View
            style={[
              styles.toggleRow,
              { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
            ]}
          >
            {[
              { id: "expense", label: "Expenses" },
              { id: "income", label: "Income" },
            ].map((option) => {
              const isSelected = categoryView === option.id
              return (
                <Pressable
                  key={option.id}
                  onPress={() => setCategoryView(option.id)}
                  style={[
                    styles.toggleButton,
                    isSelected && { backgroundColor: colors.surface },
                  ]}
                >
                  <Text
                    style={[
                      styles.toggleText,
                      { color: isSelected ? colors.text : colors.textMuted },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </View>

        {categoryData.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            No {categoryView === "expense" ? "expenses" : "income"} for this
            period.
          </Text>
        ) : (
          <DonutChartCard categoryData={categoryData} />
        )}
      </View>

      {/* 4 Highlight Cards */}
      <View style={styles.gridRow}>
        <StatCard
          title="Biggest Expense"
          value={
            biggestExpense
              ? `-${formatCurrency(biggestExpense.amount)}`
              : "—"
          }
          subtitle={
            biggestExpense
              ? `${biggestExpense.title} · ${biggestExpense.category}`
              : "No expenses yet"
          }
          valueColor={biggestExpense ? colors.expense : colors.textMuted}
        />
        <StatCard
          title="Biggest Income"
          value={
            biggestIncome
              ? `+${formatCurrency(biggestIncome.amount)}`
              : "—"
          }
          subtitle={
            biggestIncome
              ? `${biggestIncome.title} · ${biggestIncome.category}`
              : "No income yet"
          }
          valueColor={biggestIncome ? colors.income : colors.textMuted}
        />
      </View>
      <View style={styles.gridRow}>
        <StatCard
          title={`Top ${categoryView === "expense" ? "Expense" : "Income"}`}
          value={topCategory ? topCategory.name : "—"}
          subtitle={
            topCategory
              ? `${formatCurrency(topCategory.value)} · ${topCategory.percentage.toFixed(1)}%`
              : "No data yet"
          }
        />
        <StatCard
          title="Average Spend"
          value={formatCurrency(avgSpend.value)}
          subtitle={avgSpend.label}
        />
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 12,
    paddingBottom: 28,
  },
  header: { marginBottom: 4 },
  heading: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: 2 },
  tabsContainer: {
    flexDirection: "row",
    borderRadius: 10,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 7,
    alignItems: "center",
  },
  tabText: { fontSize: 12, fontWeight: "700" },
  periodSection: { gap: 8 },
  periodChipsRow: { gap: 8 },
  periodChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
  },
  periodChipText: { fontSize: 12, fontWeight: "600" },
  gridRow: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 4,
  },
  statLabel: { fontSize: 11, fontWeight: "600" },
  statValue: { fontSize: 18, fontWeight: "800" },
  statSub: { fontSize: 11 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  cardTitle: { fontSize: 16, fontWeight: "700" },
  emptyText: {
    fontSize: 13,
    textAlign: "center",
    paddingVertical: 20,
  },
  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  toggleRow: {
    flexDirection: "row",
    borderRadius: 8,
    borderWidth: 1,
    padding: 3,
    gap: 3,
  },
  toggleButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  toggleText: { fontSize: 11, fontWeight: "700" },
})
