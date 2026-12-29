import { ScrollView, StyleSheet, Text, View } from "react-native"
import Svg, { G, Line, Rect, Text as SvgText } from "react-native-svg"
import { useTheme } from "../context/ThemeContext"

export default function BarChartCard({ chartData }) {
  const { colors } = useTheme()

  const chartHeight = 190
  const paddingTop = 18
  const paddingBottom = 26
  const usableHeight = chartHeight - paddingTop - paddingBottom

  const highestValue = chartData.reduce((currentHighest, bucket) => {
    const bucketMax = Math.max(bucket.income, bucket.expenses)
    return bucketMax > currentHighest ? bucketMax : currentHighest
  }, 0)

  const scaleMax = highestValue > 0 ? highestValue : 1
  const groupWidth = chartData.length > 14 ? 26 : 46
  const barWidth = chartData.length > 14 ? 8 : 14
  const leftAxisWidth = 44
  const chartWidth = Math.max(300, chartData.length * groupWidth + leftAxisWidth + 12)

  const gridLines = [0, 0.5, 1]

  return (
    <View>
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: "#16a34a" }]} />
          <Text style={[styles.legendText, { color: colors.textMuted }]}>
            Income
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: "#dc2626" }]} />
          <Text style={[styles.legendText, { color: colors.textMuted }]}>
            Expenses
          </Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Svg width={chartWidth} height={chartHeight}>
          {gridLines.map((ratio) => {
            const lineY = paddingTop + usableHeight * (1 - ratio)
            const tickValue = Math.round(scaleMax * ratio)
            return (
              <G key={ratio}>
                <Line
                  x1={leftAxisWidth}
                  y1={lineY}
                  x2={chartWidth}
                  y2={lineY}
                  stroke={colors.border}
                  strokeDasharray="4 4"
                  strokeWidth={1}
                />
                <SvgText
                  x={leftAxisWidth - 6}
                  y={lineY + 4}
                  fontSize={10}
                  fill={colors.textMuted}
                  textAnchor="end"
                >
                  ₹{tickValue}
                </SvgText>
              </G>
            )
          })}

          {chartData.map((bucket, index) => {
            const centerX = leftAxisWidth + index * groupWidth + groupWidth / 2
            const incomeHeight = (bucket.income / scaleMax) * usableHeight
            const expenseHeight = (bucket.expenses / scaleMax) * usableHeight
            const baseY = paddingTop + usableHeight

            return (
              <G key={bucket.key}>
                {incomeHeight > 0 && (
                  <Rect
                    x={centerX - barWidth - 1}
                    y={baseY - incomeHeight}
                    width={barWidth}
                    height={incomeHeight}
                    rx={3}
                    fill="#16a34a"
                  />
                )}
                {expenseHeight > 0 && (
                  <Rect
                    x={centerX + 1}
                    y={baseY - expenseHeight}
                    width={barWidth}
                    height={expenseHeight}
                    rx={3}
                    fill="#dc2626"
                  />
                )}
                <SvgText
                  x={centerX}
                  y={chartHeight - 6}
                  fontSize={10}
                  fill={colors.textMuted}
                  textAnchor="middle"
                >
                  {bucket.label}
                </SvgText>
              </G>
            )
          })}
        </Svg>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  legendRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 8,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 12,
    fontWeight: "500",
  },
})
