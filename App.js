import { Ionicons } from "@expo/vector-icons"
import { StatusBar } from "expo-status-bar"
import { useState } from "react"
import { Pressable, StyleSheet, Text, View } from "react-native"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { ThemeProvider, useTheme } from "./src/context/ThemeContext"
import { TransactionProvider } from "./src/context/TransactionContext"
import AnalyticsScreen from "./src/screens/AnalyticsScreen"
import DashboardScreen from "./src/screens/DashboardScreen"
import TransactionsScreen from "./src/screens/TransactionsScreen"

const NAV_TABS = [
  { id: "dashboard", label: "Dashboard", icon: "grid-outline", activeIcon: "grid" },
  {
    id: "transactions",
    label: "Transactions",
    icon: "receipt-outline",
    activeIcon: "receipt",
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: "bar-chart-outline",
    activeIcon: "bar-chart",
  },
]

function MainShell() {
  const { isDark, colors, toggleTheme } = useTheme()
  const [activeTab, setActiveTab] = useState("dashboard")

  function renderActiveScreen() {
    if (activeTab === "transactions") return <TransactionsScreen />
    if (activeTab === "analytics") return <AnalyticsScreen />
    return (
      <DashboardScreen onOpenTransactions={() => setActiveTab("transactions")} />
    )
  }

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <StatusBar style={colors.statusBarStyle} />

      {/* Top App Bar */}
      <View
        style={[
          styles.topBar,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <Text style={[styles.brandTitle, { color: colors.text }]}>
          Expense Tracker
        </Text>
        <Pressable
          onPress={toggleTheme}
          accessibilityLabel="Toggle theme"
          style={[
            styles.themeButton,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
          ]}
        >
          <Ionicons
            name={isDark ? "sunny-outline" : "moon-outline"}
            size={18}
            color={colors.text}
          />
        </Pressable>
      </View>

      {/* Active Screen */}
      <View style={styles.screenArea}>{renderActiveScreen()}</View>

      {/* Bottom Tab Navigation */}
      <View
        style={[
          styles.tabBar,
          { backgroundColor: colors.surface, borderTopColor: colors.border },
        ]}
      >
        {NAV_TABS.map((tab) => {
          const isActive = activeTab === tab.id
          return (
            <Pressable
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={styles.tabItem}
            >
              <Ionicons
                name={isActive ? tab.activeIcon : tab.icon}
                size={21}
                color={isActive ? colors.text : colors.textMuted}
              />
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: isActive ? colors.text : colors.textMuted,
                    fontWeight: isActive ? "700" : "500",
                  },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </SafeAreaView>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <TransactionProvider>
          <MainShell />
        </TransactionProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  themeButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  screenArea: {
    flex: 1,
  },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingTop: 8,
    paddingBottom: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    paddingVertical: 4,
  },
  tabLabel: {
    fontSize: 11,
  },
})
