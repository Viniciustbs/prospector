import * as echarts from 'echarts/core';
import { useEffect } from 'react';

export function useChart(
  ref: React.RefObject<HTMLDivElement | null>,
  option: echarts.EChartsCoreOption,
  deps: unknown[],
) {
  useEffect(() => {
    if (!ref.current) return;

    const chart = echarts.init(ref.current);
    chart.setOption(option);

    const handleResize = () => chart.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.dispose();
    };
  }, deps);
}
