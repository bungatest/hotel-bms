import { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { BarChart as EChartsBarChart, type BarSeriesOption } from 'echarts/charts';
import {
  GridComponent,
  LegendComponent,
  TooltipComponent,
  type GridComponentOption,
  type LegendComponentOption,
  type TooltipComponentOption,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([
  EChartsBarChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  CanvasRenderer,
]);

type BarChartOption = echarts.ComposeOption<
  | BarSeriesOption
  | GridComponentOption
  | TooltipComponentOption
  | LegendComponentOption
>;

export interface BarSeriesDefinition {
  readonly name: string;
  readonly color: string;
  readonly data: readonly number[];
  readonly unit?: string;
}

interface BarChartProps {
  readonly labels: readonly string[];
  readonly series: readonly BarSeriesDefinition[];
  readonly yAxisName?: string;
  readonly heightClass?: string;
}

export function BarChart({
  labels,
  series,
  yAxisName,
  heightClass = 'h-60',
}: BarChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) {
      return;
    }

    const chart = echarts.init(element, undefined, { renderer: 'canvas' });
    chartRef.current = chart;

    const observer = new ResizeObserver(() => {
      chart.resize();
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) {
      return;
    }

    const option: BarChartOption = {
      animation: false,
      backgroundColor: 'transparent',
      grid: {
        top: 34,
        right: 18,
        bottom: series.length > 1 ? 74 : 56,
        left: 52,
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: 'rgba(255,255,255,0.98)',
        borderColor: '#cbd5e1',
        textStyle: { color: '#111827', fontSize: 12 },
      },
      legend: {
        bottom: 0,
        left: 'center',
        itemGap: 14,
        textStyle: { color: '#334155', fontSize: 12 },
      },
      xAxis: {
        type: 'category',
        data: [...labels],
        axisLine: { lineStyle: { color: '#cbd5e1' } },
        axisLabel: { color: '#475569', fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        name: yAxisName,
        nameLocation: 'end',
        nameGap: 12,
        nameTextStyle: { color: '#475569', fontSize: 11, align: 'left' },
        axisLabel: { color: '#475569', fontSize: 11 },
        splitLine: { lineStyle: { color: '#e2e8f0' } },
      },
      series: series.map((item) => ({
        name: item.unit ? `${item.name} (${item.unit})` : item.name,
        type: 'bar',
        barMaxWidth: 28,
        itemStyle: { color: item.color, borderRadius: [6, 6, 0, 0] },
        data: [...item.data],
      })),
    };

    chart.setOption(option, { notMerge: true });
  }, [labels, series, yAxisName]);

  return <div ref={containerRef} className={`w-full ${heightClass}`} />;
}
