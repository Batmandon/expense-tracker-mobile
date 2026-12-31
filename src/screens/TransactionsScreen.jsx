import { Ionicons } from "@expo/vector-icons"
import { useState } from "react"
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import { useTheme } from "../context/ThemeContext"
import { useTransactions } from "../context/TransactionContext"
import {
  CATEGORY_SUGGESTIONS,
  formatCurrency,
  getTodayDate,
  isValidDateString,
} from "../utils/analyticsUtils"

const filterOptions = [
  { id: "all", label: "All" },
  { id: "income", label: "Income" },
  { id: "expense", label: "Expense" },
]

export default function TransactionsScreen() {
  const { colors } = useTheme()
  const { transactions, saveTransaction, deleteTransaction } =
    useTransactions()

  // Form states live locally in this screen (only global data stays in Context)
  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState("")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("")
  const [type, setType] = useState("expense")
  const [date, setDate] = useState(() => getTodayDate())
  const [formError, setFormError] = useState("")
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState("all")

  const isEditing = editingId !== null
  const categoryOptions = CATEGORY_SUGGESTIONS[type]
  const normalizedSearchQuery = searchQuery.trim().toLowerCase()
  const orderedTransactions = [...transactions].reverse()

  const filteredTransactions = orderedTransactions.filter((transaction) => {
    if (filterType !== "all" && transaction.type !== filterType) return false
    if (!normalizedSearchQuery) return true
    const titleMatch = transaction.title.toLowerCase().includes(normalizedSearchQuery)
    const categoryMatch = transaction.category.toLowerCase().includes(normalizedSearchQuery)
    return titleMatch || categoryMatch
  })

  function resetForm() {
    setEditingId(null)
    setTitle("")
    setAmount("")
    setCategory("")
    setType("expense")
    setDate(getTodayDate())
    setFormError("")
  }

  function handleSubmit() {
    const trimmedTitle = title.trim()
    const trimmedCategory = category.trim()
    const trimmedDate = date.trim()
    const parsedAmount = Number(amount)

    if (!trimmedTitle) {
      setFormError("Please enter a transaction title.")
      return
    }
    if (!amount || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setFormError("Please enter an amount greater than 0.")
      return
    }
    if (!trimmedCategory) {
      setFormError("Please select or enter a category.")
      return
    }
    if (!isValidDateString(trimmedDate)) {
      setFormError("Please enter a valid date (YYYY-MM-DD).")
      return
    }

    saveTransaction({
      id: editingId,
      title: trimmedTitle,
      amount: parsedAmount,
      category: trimmedCategory,
      type,
      date: trimmedDate,
    })

    resetForm()
  }

  function handleStartEdit(transaction) {
    setEditingId(transaction.id)
    setTitle(transaction.title)
    setAmount(String(transaction.amount))
    setCategory(transaction.category)
    setType(transaction.type)
    setDate(transaction.date)
    setFormError("")
  }

  function adjustAmount(delta) {
    const currentAmount = Number(amount) || 0
    const nextAmount = Math.max(0, currentAmount + delta)
    setAmount(String(nextAmount))
    if (formError) setFormError("")
  }

  function handleConfirmDelete() {
    if (deleteTarget) {
      deleteTransaction(deleteTarget.id)
      if (editingId === deleteTarget.id) {
        resetForm()
      }
      setDeleteTarget(null)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={[styles.heading, { color: colors.text }]}>
            Transactions
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Add, edit, and manage all your income and expenses.
          </Text>
        </View>

        {/* Form Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            {isEditing ? "Edit Transaction" : "Add Transaction"}
          </Text>

          {/* Type Toggle */}
          <View
            style={[
              styles.segmentedControl,
              { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
            ]}
          >
            {[
              { id: "expense", label: "Expense" },
              { id: "income", label: "Income" },
            ].map((option) => {
              const isSelected = type === option.id
              return (
                <Pressable
                  key={option.id}
                  onPress={() => setType(option.id)}
                  style={[
                    styles.segmentButton,
                    isSelected && {
                      backgroundColor:
                        option.id === "income"
                          ? colors.incomeBg
                          : colors.expenseBg,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentLabel,
                      {
                        color: isSelected
                          ? option.id === "income"
                            ? colors.income
                            : colors.expense
                          : colors.textMuted,
                      },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              )
            })}
          </View>

          {/* Title */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.text }]}>Title</Text>
            <TextInput
              value={title}
              onChangeText={(nextTitle) => {
                setTitle(nextTitle)
                if (formError) setFormError("")
              }}
              placeholder="e.g. Groceries, Salary, Rent"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
            />
          </View>

          {/* Amount + Stepper */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.text }]}>
              Amount (₹)
            </Text>
            <View
              style={[
                styles.stepperRow,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
            >
              <Pressable
                onPress={() => adjustAmount(-10)}
                style={[
                  styles.stepperButton,
                  { borderRightWidth: 1, borderRightColor: colors.border },
                ]}
              >
                <Ionicons name="remove" size={18} color={colors.textMuted} />
              </Pressable>
              <TextInput
                value={amount}
                onChangeText={(nextAmount) => {
                  setAmount(nextAmount)
                  if (formError) setFormError("")
                }}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor={colors.textMuted}
                style={[styles.stepperInput, { color: colors.text }]}
              />
              <Pressable
                onPress={() => adjustAmount(10)}
                style={[
                  styles.stepperButton,
                  { borderLeftWidth: 1, borderLeftColor: colors.border },
                ]}
              >
                <Ionicons name="add" size={18} color={colors.textMuted} />
              </Pressable>
            </View>
          </View>

          {/* Date */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.text }]}>
              Date (YYYY-MM-DD)
            </Text>
            <TextInput
              value={date}
              onChangeText={(nextDate) => {
                setDate(nextDate)
                if (formError) setFormError("")
              }}
              placeholder="2026-12-29"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
            />
          </View>

          {/* Category (custom text + tap suggestions) */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.text }]}>Category</Text>
            <TextInput
              value={category}
              onChangeText={(nextCategory) => {
                setCategory(nextCategory)
                if (formError) setFormError("")
              }}
              placeholder="Pick below or type custom (e.g. Gym)"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              {categoryOptions.map((suggestion) => {
                const isPicked =
                  category.trim().toLowerCase() === suggestion.toLowerCase()
                return (
                  <Pressable
                    key={suggestion}
                    onPress={() => {
                      setCategory(suggestion)
                      if (formError) setFormError("")
                    }}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: isPicked
                          ? colors.primary
                          : colors.surfaceMuted,
                        borderColor: isPicked ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: isPicked
                            ? colors.primaryText
                            : colors.textMuted,
                        },
                      ]}
                    >
                      {suggestion}
                    </Text>
                  </Pressable>
                )
              })}
            </ScrollView>
          </View>

          {Boolean(formError) && (
            <View
              style={[
                styles.errorBox,
                { backgroundColor: colors.dangerBg, borderColor: colors.danger },
              ]}
            >
              <Ionicons name="alert-circle" size={16} color={colors.danger} />
              <Text style={[styles.errorText, { color: colors.danger }]}>
                {formError}
              </Text>
            </View>
          )}

          <View style={styles.formActions}>
            <Pressable
              onPress={handleSubmit}
              style={[
                styles.primaryButton,
                { backgroundColor: colors.primary },
              ]}
            >
              <Text
                style={[styles.primaryButtonText, { color: colors.primaryText }]}
              >
                {isEditing ? "Update Transaction" : "+ Add Transaction"}
              </Text>
            </Pressable>

            {isEditing && (
              <Pressable
                onPress={resetForm}
                style={[
                  styles.outlineButton,
                  { borderColor: colors.border },
                ]}
              >
                <Text style={[styles.outlineButtonText, { color: colors.text }]}>
                  Cancel
                </Text>
              </Pressable>
            )}
          </View>
        </View>

        {/* Transactions List */}
        <View style={styles.listHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            All Transactions
          </Text>
          <Text style={[styles.countText, { color: colors.textMuted }]}>
            {filteredTransactions.length}{" "}
            {filteredTransactions.length === 1 ? "entry" : "entries"}
          </Text>
        </View>

        <View style={[styles.searchRow, { borderColor: colors.border, backgroundColor: colors.surface }]}>

          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by title or category"
            placeholderTextColor={colors.textMuted}
            style={[
              { flex: 1, fontSize: 14 },
              {
                color: colors.text,
              },
            ]}
          />

          {Boolean(searchQuery) && (
            <Pressable onPress={() => setSearchQuery("")}
              accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          )}
        </View>

        <View style={{ flexDirection: "row", gap: 8 }}>
          {filterOptions.map((option) => {
            const isSelected = filterType === option.id
            return (
              <Pressable
                key={option.id}
                onPress={() => setFilterType(option.id)}
                style={[
                  styles.chip,
                  { backgroundColor: isSelected ? colors.primary : colors.surfaceMuted },
                  { borderColor: isSelected ? colors.primary : colors.border },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: isSelected ? colors.primaryText : colors.textMuted },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            )
          })}
        </View>

        {filteredTransactions.length === 0 ? (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              {normalizedSearchQuery
                ? `No transactions found for "${normalizedSearchQuery}".`
                : filterType !== "all"
                  ? `No ${filterType} transactions found.`
                  : "No transactions yet. Add your first income or expense above."}
            </Text>
          </View>
        ) : (
          filteredTransactions.map((transaction) => {
            const isIncome = transaction.type === "income"
            const isBeingEdited = editingId === transaction.id
            return (
              <View
                key={transaction.id}
                style={[
                  styles.txCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: isBeingEdited ? colors.primary : colors.border,
                  },
                ]}
              >
                <View style={styles.txLeft}>
                  <Text
                    style={[styles.txTitle, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {transaction.title}
                  </Text>
                  <View style={styles.badgeRow}>
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: isIncome
                            ? colors.incomeBg
                            : colors.expenseBg,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          { color: isIncome ? colors.income : colors.expense },
                        ]}
                      >
                        {isIncome ? "Income" : "Expense"}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.badge,
                        { backgroundColor: colors.surfaceMuted },
                      ]}
                    >
                      <Text
                        style={[styles.badgeText, { color: colors.textMuted }]}
                      >
                        {transaction.category}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.txDate, { color: colors.textMuted }]}>
                    {transaction.date}
                  </Text>
                </View>

                <View style={styles.txRight}>
                  <Text
                    style={[
                      styles.txAmount,
                      { color: isIncome ? colors.income : colors.expense },
                    ]}
                  >
                    {isIncome ? "+" : "-"}
                    {formatCurrency(transaction.amount)}
                  </Text>
                  <View style={styles.actionRow}>
                    <Pressable
                      onPress={() =>
                        isBeingEdited
                          ? resetForm()
                          : handleStartEdit(transaction)
                      }
                      style={[
                        styles.iconButton,
                        { backgroundColor: colors.surfaceMuted },
                      ]}
                    >
                      <Ionicons
                        name={isBeingEdited ? "close" : "pencil"}
                        size={15}
                        color={colors.text}
                      />
                    </Pressable>
                    <Pressable
                      onPress={() => setDeleteTarget(transaction)}
                      style={[
                        styles.iconButton,
                        { backgroundColor: colors.dangerBg },
                      ]}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={15}
                        color={colors.danger}
                      />
                    </Pressable>
                  </View>
                </View>
              </View>
            )
          })
        )}
      </ScrollView>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={Boolean(deleteTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteTarget(null)}
      >
        <Pressable
          style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}
          onPress={() => setDeleteTarget(null)}
        >
          <Pressable
            style={[
              styles.modalCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            onPress={(event) => event.stopPropagation()}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Delete Transaction?
            </Text>
            <Text style={[styles.modalBody, { color: colors.textMuted }]}>
              Are you sure you want to delete{" "}
              <Text style={{ color: colors.text, fontWeight: "700" }}>
                {deleteTarget?.title}
              </Text>{" "}
              ({deleteTarget ? formatCurrency(deleteTarget.amount) : ""})?
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setDeleteTarget(null)}
                style={[styles.outlineButton, { borderColor: colors.border }]}
              >
                <Text style={[styles.outlineButtonText, { color: colors.text }]}>
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={handleConfirmDelete}
                style={[
                  styles.deleteConfirmButton,
                  { backgroundColor: colors.danger },
                ]}
              >
                <Text style={styles.deleteConfirmText}>Delete</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    padding: 16,
    gap: 12,
    paddingBottom: 28,
  },
  header: { marginBottom: 4 },
  heading: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: 2 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  cardTitle: { fontSize: 17, fontWeight: "700" },
  segmentedControl: {
    flexDirection: "row",
    borderRadius: 10,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  segmentLabel: { fontSize: 13, fontWeight: "700" },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: "600" },
  input: {
    height: 44,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  stepperRow: {
    flexDirection: "row",
    height: 44,
    borderWidth: 1,
    borderRadius: 10,
    overflow: "hidden",
  },
  stepperButton: {
    width: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperInput: {
    flex: 1,
    textAlign: "center",
    fontSize: 15,
    fontWeight: "600",
  },
  chipsRow: {
    gap: 8,
    paddingTop: 2,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: "600" },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  errorText: { fontSize: 12, fontWeight: "600", flex: 1 },
  formActions: { flexDirection: "row", gap: 8, marginTop: 4 },
  primaryButton: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: { fontSize: 14, fontWeight: "700" },
  outlineButton: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  outlineButtonText: { fontSize: 14, fontWeight: "600" },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  sectionTitle: { fontSize: 17, fontWeight: "700" },
  countText: { fontSize: 12, fontWeight: "600" },
  emptyText: { fontSize: 13, textAlign: "center", paddingVertical: 12 },
  txCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  txLeft: { flex: 1, gap: 6 },
  txTitle: { fontSize: 15, fontWeight: "700" },
  badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  badgeText: { fontSize: 11, fontWeight: "600" },
  txDate: { fontSize: 11 },
  txRight: { alignItems: "flex-end", gap: 8 },
  txAmount: { fontSize: 15, fontWeight: "800" },
  actionRow: { flexDirection: "row", gap: 8 },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  modalTitle: { fontSize: 18, fontWeight: "700" },
  modalBody: { fontSize: 14, lineHeight: 20 },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 6,
  },
  deleteConfirmButton: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteConfirmText: { color: "#ffffff", fontSize: 14, fontWeight: "700" },

  searchRow: {
    flexDirection: "row", alignItems: "center",
    height: 44, borderWidth: 1,
    borderRadius: 10, paddingHorizontal: 12, gap: 8
  },
})
