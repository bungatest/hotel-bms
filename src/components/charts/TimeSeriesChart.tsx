import { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { LineChart, type LineSeriesOption } from 'echarts/charts';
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
  LineChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  CanvasRenderer,
]);

type ChartOption = echarts.ComposeOption<
  | LineSeriesOption
  | GridComponentOption
  | TooltipComponentOption
  | LegendComponentOption
>;

export interface TimeSeriesDefinition {
  readonly name: string;
  readonly color: string;
  readonly data: readonly number[];
  readonly unit?: string;
  readonly yAxisIndex?: 0 | 1;
}

interface TimeSeriesChartProps {
  readonly labels: readonly string[];
  readonly series: readonly TimeSeriesDefinition[];
  readonly yAxisName?: string;
  readonly secondaryYAxisName?: string;
  readonly heightClass?: string;
}

export function TimeSeriesChart({
  labels,
  series,
  yAxisName,
  secondaryYAxisName,
  heightClass = 'h-60',
}: TimeSeriesChartProps) {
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

    const yAxis: ChartOption['yAxis'] = secondaryYAxisName
      ? [
          {
            type: 'value',
            name: yAxisName,
            nameLocation: 'end',
            nameGap: 12,
            nameTextStyle: { color: '#475569', fontSize: 12, align: 'left' },
            axisLabel: { color: '#475569', fontSize: 12 },
            splitLine: { lineStyle: { color: '#e2e8f0' } },
          },
          {
            type: 'value',
            name: secondaryYAxisName,
            nameLocation: 'end',
            nameGap: 12,
            nameTextStyle: { color: '#475569', fontSize: 12, align: 'right' },
            axisLabel: { color: '#475569', fontSize: 12 },
            splitLine: { show: false },
          },
        ]
      : {
          type: 'value',
          name: yAxisName,
          nameLocation: 'end',
          nameGap: 12,
          nameTextStyle: { color: '#475569', fontSize: 12, align: 'left' },
          axisLabel: { color: '#475569', fontSize: 12 },
          splitLine: { lineStyle: { color: '#e2e8f0' } },
        };

    const option: ChartOption = {
      animation: false,
      backgroundColor: 'transparent',
      grid: {
        top: 34,
        right: secondaryYAxisName ? 48 : 18,
        bottom: series.length > 2 ? 78 : 58,
        left: 48,
      },
      tooltip: {
        trigger: 'axis',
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
        boundaryGap: false,
        data: [...labels],
        axisLine: { lineStyle: { color: '#cbd5e1' } },
        axisLabel: { color: '#475569', fontSize: 12 },
      },
      yAxis,
      series: series.map((item) => ({
        name: item.unit ? `${item.name} (${item.unit})` : item.name,
        type: 'line',
        smooth: true,
        showSymbol: false,
        yAxisIndex: item.yAxisIndex ?? 0,
        lineStyle: { width: 2.25, color: item.color },
        itemStyle: { color: item.color },
        data: [...item.data],
      })),
    };

    chart.setOption(option, { notMerge: true });
  }, [labels, series, yAxisName, secondaryYAxisName]);

  return <div ref={containerRef} className={`w-full ${heightClass}`} />;
}
