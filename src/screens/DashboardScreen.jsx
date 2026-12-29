import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import { useTheme } from "../context/ThemeContext"
import { useTransactions } from "../context/TransactionContext"
import { formatCurrency } from "../utils/analyticsUtils"

function SummaryCard({ title, amount, description, valueColor }) {
  const { colors } = useTheme()

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.cardLabel, { color: colors.textMuted }]}>
        {title}
      </Text>
      <Text style={[styles.cardValue, { color: valueColor || colors.text }]}>
        {amount}
      </Text>
      <Text style={[styles.cardHint, { color: colors.textMuted }]}>
        {description}
      </Text>
    </View>
  )
}

export default function DashboardScreen({ onOpenTransactions }) {
  const { colors } = useTheme()
  const { transactions, income, expenses } = useTransactions()

  const balance = income - expenses
  const recentTransactions = [...transactions].reverse().slice(0, 5)

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.heading, { color: colors.text }]}>Dashboard</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Here's an overview of your finances.
        </Text>
      </View>

      <SummaryCard
        title="Balance"
        amount={`${balance >= 0 ? "" : "-"}${formatCurrency(Math.abs(balance))}`}
        description="Income minus expenses"
        valueColor={balance >= 0 ? colors.text : colors.expense}
      />

      <View style={styles.row}>
        <View style={styles.half}>
          <SummaryCard
            title="Total Income"
            amount={`+${formatCurrency(income)}`}
            description="Your earnings"
            valueColor={colors.income}
          />
        </View>
        <View style={styles.half}>
          <SummaryCard
            title="Total Expenses"
            amount={`-${formatCurrency(expenses)}`}
            description="Your spending"
            valueColor={colors.expense}
          />
        </View>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.recentHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Recent Transactions
          </Text>
          <Pressable onPress={onOpenTransactions}>
            <Text style={[styles.viewAll, { color: colors.textMuted }]}>
              View all
            </Text>
          </Pressable>
        </View>

        {recentTransactions.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            No transactions yet. Tap Transactions to add your first entry.
          </Text>
        ) : (
          recentTransactions.map((transaction, index) => {
            const isIncome = transaction.type === "income"
            const isLast = index === recentTransactions.length - 1
            return (
              <View
                key={transaction.id}
                style={[
                  styles.txRow,
                  !isLast && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <View style={styles.txInfo}>
                  <Text
                    style={[styles.txTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {transaction.title}
                  </Text>
                  <Text style={[styles.txMeta, { color: colors.textMuted }]}>
                    {isIncome ? "Income" : "Expense"} · {transaction.category}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.txAmount,
                    { color: isIncome ? colors.income : colors.expense },
                  ]}
                >
                  {isIncome ? "+" : "-"}
                  {formatCurrency(transaction.amount)}
                </Text>
              </View>
            )
          })
        )}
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
  header: {
    marginBottom: 4,
  },
  heading: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  half: {
    flex: 1,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  cardValue: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 6,
  },
  cardHint: {
    fontSize: 11,
    marginTop: 4,
  },
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  viewAll: {
    fontSize: 13,
    fontWeight: "600",
  },
  emptyText: {
    fontSize: 13,
    paddingVertical: 14,
    textAlign: "center",
  },
  txRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  txInfo: {
    flex: 1,
  },
  txTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  txMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  txAmount: {
    fontSize: 15,
    fontWeight: "700",
  },
})
