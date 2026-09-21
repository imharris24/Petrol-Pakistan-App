import { useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, Line, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';

import { BorderRadius, Colors, Spacing } from '@/constants/theme';
import { APP_STRINGS } from '@/constants/strings';
import type { FuelHistoryRecord } from '@/types/fuel';
import { formatDateShort } from '@/utils/dateUtils';

type Props = {
  data: FuelHistoryRecord[];
  height?: number;
  accentColor?: string;
  title?: string;
};

const PADDING = { top: 20, right: 8, bottom: 28, left: 44 };
const GRID_LINES = 4;
const X_LABEL_COUNT = 5;

export function SimpleChart({ data, height = 180, accentColor = Colors.light.accent, title }: Props) {
  const { width: screenW } = useWindowDimensions();
  const chartWidth = Math.min(screenW - Spacing.four * 2 - Spacing.three * 2, 480);

  const { points, yLabels, xLabels } = useMemo(() => {
    if (!data.length) return { points: null, yLabels: [], xLabels: [] };

    const reversed = [...data].reverse();

    const prices = reversed.map((d) => d.price);
    const rawMin = Math.min(...prices);
    const rawMax = Math.max(...prices);
    const pad = (rawMax - rawMin) * 0.18 || 1;
    const minVal = rawMin - pad;
    const maxVal = rawMax + pad;
    const range = maxVal - minVal;

    const drawW = chartWidth - PADDING.left - PADDING.right;
    const drawH = height - PADDING.top - PADDING.bottom;

    const coords = reversed.map((d, i) => ({
      x: PADDING.left + (i / Math.max(reversed.length - 1, 1)) * drawW,
      y: PADDING.top + (1 - (d.price - minVal) / range) * drawH,
    }));

    let line = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 1; i < coords.length; i++) {
      const prev = coords[i - 1];
      const curr = coords[i];
      const cpx = (prev.x + curr.x) / 2;
      line += ` C ${cpx} ${prev.y}, ${cpx} ${curr.y}, ${curr.x} ${curr.y}`;
    }

    const lastX = coords[coords.length - 1].x;
    const firstX = coords[0].x;
    const bottom = PADDING.top + drawH;
    const area = `${line} L ${lastX} ${bottom} L ${firstX} ${bottom} Z`;

    const yLabels = Array.from({ length: GRID_LINES + 1 }, (_, i) => {
      const val = maxVal - (range * i) / GRID_LINES;
      const y = PADDING.top + (i / GRID_LINES) * drawH;
      return { label: `Rs. ${Math.round(val)}`, y };
    });

    const step = Math.max(1, Math.floor((reversed.length - 1) / (X_LABEL_COUNT - 1)));
    const xIndices = new Set<number>();
    for (let i = 0; i < reversed.length; i += step) {
      xIndices.add(i);
    }
    xIndices.add(reversed.length - 1);

    const xLabels = [...xIndices].slice(0, X_LABEL_COUNT).map((idx) => {
      const d = reversed[idx];
      const x = PADDING.left + (idx / Math.max(reversed.length - 1, 1)) * drawW;
      return { label: formatDateShort(d.date), x };
    });

    return { points: { line, area }, yLabels, xLabels };
  }, [data, height, chartWidth]);

  if (!data.length) {
    return (
      <View style={styles.container}>
        {title ? <Text style={styles.title}>{title}</Text> : null}
        <View style={[styles.emptyWrap, { height }]}>
          <Text style={styles.emptyText}>{APP_STRINGS.stats.noData}</Text>
        </View>
      </View>
    );
  }

  return (
    <View
      style={styles.container}
      accessibilityLabel={APP_STRINGS.accessibility.chart}
      accessibilityRole="image"
    >
      {title ? <Text style={styles.title}>{title}</Text> : null}
      <View style={styles.chartWrap}>
        <Svg width={chartWidth} height={height} viewBox={`0 0 ${chartWidth} ${height}`}>
          <Defs>
            <LinearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={accentColor} stopOpacity="0.2" />
              <Stop offset="1" stopColor={accentColor} stopOpacity="0.01" />
            </LinearGradient>
          </Defs>

          {yLabels.map((l, i) => (
            <Line
              key={`g-${i}`}
              x1={PADDING.left}
              y1={l.y}
              x2={chartWidth - PADDING.right}
              y2={l.y}
              stroke={Colors.light.borderLight}
              strokeWidth={1}
            />
          ))}

          <Path d={points!.area} fill="url(#areaGrad)" />
          <Path
            d={points!.line}
            stroke={accentColor}
            strokeWidth={2.5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {yLabels.map((l, i) => (
            <SvgText
              key={`y-${i}`}
              x={PADDING.left - 6}
              y={l.y + 4}
              fontSize={9}
              fill={Colors.light.textTertiary}
              textAnchor="end"
            >
              {l.label}
            </SvgText>
          ))}

          {xLabels.map((l, i) => (
            <SvgText
              key={`x-${i}`}
              x={l.x}
              y={height - 6}
              fontSize={9}
              fill={Colors.light.textTertiary}
              textAnchor="middle"
            >
              {l.label}
            </SvgText>
          ))}
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.backgroundElement,
    borderRadius: BorderRadius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
    overflow: 'hidden',
  },
  title: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.light.textTertiary,
    letterSpacing: 1.2,
    marginBottom: Spacing.two,
  },
  chartWrap: {
    alignItems: 'center',
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: Colors.light.textTertiary,
  },
});
