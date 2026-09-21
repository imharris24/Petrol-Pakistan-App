import { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { Colors } from '@/constants/theme';
import { APP_STRINGS } from '@/constants/strings';
import type { FuelHistoryRecord } from '@/types/fuel';

type Props = {
  data: FuelHistoryRecord[];
  width?: number;
  height?: number;
  color?: string;
};

const PAD = { top: 4, right: 2, bottom: 4, left: 2 };

export function MiniChart({ data, width = 140, height = 80, color = Colors.light.accent }: Props) {
  const path = useMemo(() => {
    if (data.length < 2) return { line: '', area: '' };

    const prices = data.map((d) => d.price);
    const rawMin = Math.min(...prices);
    const rawMax = Math.max(...prices);
    const pad = (rawMax - rawMin) * 0.2 || 1;
    const minVal = rawMin - pad;
    const maxVal = rawMax + pad;
    const range = maxVal - minVal;

    const drawW = width - PAD.left - PAD.right;
    const drawH = height - PAD.top - PAD.bottom;

    const coords = data.map((d, i) => ({
      x: PAD.left + (i / (data.length - 1)) * drawW,
      y: PAD.top + (1 - (d.price - minVal) / range) * drawH,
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
    const bottom = PAD.top + drawH;
    const area = `${line} L ${lastX} ${bottom} L ${firstX} ${bottom} Z`;

    return { line, area };
  }, [data, width, height]);

  if (data.length < 2) return null;

  return (
    <View
      accessibilityLabel={APP_STRINGS.accessibility.miniChart}
      accessibilityRole="image"
    >
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <LinearGradient id="miniGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity="0.2" />
            <Stop offset="1" stopColor={color} stopOpacity="0.01" />
          </LinearGradient>
        </Defs>
        <Path d={path.area} fill="url(#miniGrad)" />
        <Path d={path.line} stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}
