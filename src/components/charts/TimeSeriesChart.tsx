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
  heightClass = 'h-72',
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
            nameTextStyle: { color: '#94a3b8', fontSize: 11 },
            axisLabel: { color: '#94a3b8', fontSize: 11 },
            splitLine: { lineStyle: { color: '#1e293b' } },
          },
          {
            type: 'value',
            name: secondaryYAxisName,
            nameTextStyle: { color: '#94a3b8', fontSize: 11 },
            axisLabel: { color: '#94a3b8', fontSize: 11 },
            splitLine: { show: false },
          },
        ]
      : {
          type: 'value',
          name: yAxisName,
          nameTextStyle: { color: '#94a3b8', fontSize: 11 },
          axisLabel: { color: '#94a3b8', fontSize: 11 },
          splitLine: { lineStyle: { color: '#1e293b' } },
        };

    const option: ChartOption = {
      animation: false,
      backgroundColor: 'transparent',
      grid: {
        top: 40,
        right: secondaryYAxisName ? 56 : 20,
        bottom: 28,
        left: 52,
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0f172a',
        borderColor: '#334155',
        textStyle: { color: '#e2e8f0', fontSize: 12 },
      },
      legend: {
        top: 4,
        textStyle: { color: '#cbd5e1', fontSize: 12 },
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: [...labels],
        axisLine: { lineStyle: { color: '#334155' } },
        axisLabel: { color: '#94a3b8', fontSize: 11 },
      },
      yAxis,
      series: series.map((item) => ({
        name: item.unit ? `${item.name} (${item.unit})` : item.name,
        type: 'line',
        smooth: true,
        showSymbol: false,
        yAxisIndex: item.yAxisIndex ?? 0,
        lineStyle: { width: 2, color: item.color },
        itemStyle: { color: item.color },
        data: [...item.data],
      })),
    };

    chart.setOption(option, { notMerge: true });
  }, [labels, series, yAxisName, secondaryYAxisName]);

  return <div ref={containerRef} className={`w-full ${heightClass}`} />;
}
