import { StyleSheet, Text, View } from "react-native"
import Svg, { Circle, G } from "react-native-svg"
import { useTheme } from "../context/ThemeContext"
import { formatCurrency } from "../utils/analyticsUtils"

export default function DonutChartCard({ categoryData }) {
  const { colors } = useTheme()

  const size = 180
  const strokeWidth = 26
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const center = size / 2

  const totalAmount = categoryData.reduce(
    (runningTotal, entry) => runningTotal + entry.value,
    0
  )

  let cumulativeOffset = 0

  return (
    <View style={styles.container}>
      <View style={styles.chartWrapper}>
        <Svg width={size} height={size}>
          <G rotation="-90" origin={`${center}, ${center}`}>
            <Circle
              cx={center}
              cy={center}
              r={radius}
              stroke={colors.surfaceMuted}
              strokeWidth={strokeWidth}
              fill="none"
            />
            {categoryData.map((entry) => {
              const segmentLength =
                (entry.percentage / 100) * circumference
              const currentOffset = cumulativeOffset
              cumulativeOffset += segmentLength

              return (
                <Circle
                  key={entry.name}
                  cx={center}
                  cy={center}
                  r={radius}
                  stroke={entry.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${segmentLength} ${circumference}`}
                  strokeDashoffset={-currentOffset}
                  strokeLinecap="butt"
                  fill="none"
                />
              )
            })}
          </G>
        </Svg>

        <View style={styles.centerLabel}>
          <Text style={[styles.centerCaption, { color: colors.textMuted }]}>
            Total
          </Text>
          <Text
            style={[styles.centerAmount, { color: colors.text }]}
            numberOfLines={1}
          >
            {formatCurrency(totalAmount)}
          </Text>
        </View>
      </View>

      <View style={styles.list}>
        {categoryData.map((entry) => (
          <View key={entry.name} style={styles.row}>
            <View style={styles.rowTop}>
              <View style={styles.nameGroup}>
                <View
                  style={[styles.dot, { backgroundColor: entry.color }]}
                />
                <Text
                  style={[styles.name, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {entry.name}
                </Text>
              </View>
              <Text style={[styles.valueText, { color: colors.textMuted }]}>
                <Text style={{ color: colors.text, fontWeight: "700" }}>
                  {formatCurrency(entry.value)}
                </Text>{" "}
                · {entry.percentage.toFixed(1)}%
              </Text>
            </View>
            <View
              style={[
                styles.track,
                { backgroundColor: colors.surfaceMuted },
              ]}
            >
              <View
                style={[
                  styles.fill,
                  {
                    width: `${entry.percentage}%`,
                    backgroundColor: entry.color,
                  },
                ]}
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: 18,
  },
  chartWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  centerLabel: {
    position: "absolute",
    alignItems: "center",
    maxWidth: 112,
  },
  centerCaption: {
    fontSize: 11,
    fontWeight: "500",
  },
  centerAmount: {
    fontSize: 15,
    fontWeight: "700",
    marginTop: 2,
  },
  list: {
    gap: 12,
  },
  row: {
    gap: 6,
  },
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  nameGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  name: {
    fontSize: 13,
    fontWeight: "600",
    flexShrink: 1,
  },
  valueText: {
    fontSize: 12,
  },
  track: {
    height: 6,
    borderRadius: 99,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 99,
  },
})
