// Small React wrapper around Apache ECharts (tree-shaken: only the chart types
// and components the dashboard uses are registered).
import React, { useEffect, useRef } from "react";
import * as echarts from "echarts/core";
import { LineChart, BarChart, PieChart } from "echarts/charts";
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  GraphicComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

echarts.use([
  LineChart,
  BarChart,
  PieChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  GraphicComponent,
  CanvasRenderer,
]);

// Brand colours (CLAUDE.md palette) first, then darker/lighter shades of the
// same orange and grey for charts with more slices than the palette has.
export const CHART_COLORS = [
  "#EC8D57",
  "#2F2F2F",
  "#F0BA94",
  "#A9521F",
  "#8C8C8C",
  "#F7D3B8",
  "#5A5A5A",
  "#C96E3A",
  "#BFBFBF",
  "#FCE3D2",
];

const EChart = ({ option, onEvents, className, instanceRef }) => {
  const ref = useRef(null);
  const chart = useRef(null);
  const events = useRef(onEvents);
  events.current = onEvents;

  useEffect(() => {
    const instance = echarts.init(ref.current, null, { renderer: "canvas" });
    chart.current = instance;
    if (instanceRef) instanceRef.current = instance;
    // Handlers read the latest props through the ref, so they're bound once.
    ["click"].forEach((name) =>
      instance.on(name, (params) => {
        const handler = events.current && events.current[name];
        if (handler) handler(params);
      })
    );
    // "axisClick": a click anywhere inside the grid reports the x-axis
    // category under the pointer (easier to hit than a line chart's dot).
    instance.getZr().on("click", (e) => {
      const handler = events.current && events.current.axisClick;
      if (!handler || !instance.containPixel("grid", [e.offsetX, e.offsetY])) return;
      const [index] = instance.convertFromPixel({ gridIndex: 0 }, [e.offsetX, e.offsetY]) || [];
      const categories = (instance.getOption().xAxis || [])[0]?.data || [];
      const name = categories[Math.round(index)];
      if (name !== undefined) handler({ dataIndex: Math.round(index), name: `${name}` });
    });
    // The content card changes size with the window and the sidebar; follow
    // the box itself rather than the window.
    const observer = new ResizeObserver(() => instance.resize());
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      instance.dispose();
      chart.current = null;
      if (instanceRef) instanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (chart.current && option) {
      chart.current.setOption(option, { notMerge: true });
    }
  }, [option]);

  return <div ref={ref} className={className} />;
};

export default EChart;
