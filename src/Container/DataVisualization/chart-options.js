// Number formatting and ECharts option builders for the Data Visualization
// dashboard. Kept apart from the page so the page reads as layout only.
import { CHART_COLORS } from "./echart";

const TEXT = "#2F2F2F";
const ORANGE = "#EC8D57";
const GRID_LINE = "#FCE3D2";
const FONT = "Open Sans, sans-serif";

const num = (v) => (typeof v === "number" && isFinite(v) ? v : Number(v) || 0);

// 4306 -> "4,306"
export const formatCount = (v) => num(v).toLocaleString("en-US");

// 303497076.74 -> "303,497,076.74"
export const formatAmount = (v) =>
  num(v).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// 562530000 -> "562.53M", 1360000000 -> "1.36bn", 12220 -> "12.22K"
export const formatShort = (v) => {
  const n = num(v);
  const abs = Math.abs(n);
  const fixed = (x) => (Math.round(x * 100) / 100).toFixed(2);
  if (abs >= 1e9) return `${fixed(n / 1e9)}bn`;
  if (abs >= 1e6) return `${fixed(n / 1e6)}M`;
  if (abs >= 1e3) return `${fixed(n / 1e3)}K`;
  return formatCount(Math.round(n * 100) / 100);
};

// Axis labels: 1000 -> "1K"
const axisShort = (v) => {
  const abs = Math.abs(v);
  if (abs >= 1e9) return `${v / 1e9}bn`;
  if (abs >= 1e6) return `${v / 1e6}M`;
  if (abs >= 1e3) return `${v / 1e3}K`;
  return `${v}`;
};

const baseText = { fontFamily: FONT, color: TEXT };

const tooltip = (extra) => ({
  confine: true,
  textStyle: { fontFamily: FONT, color: TEXT, fontSize: 12 },
  borderColor: "#F0BA94",
  ...extra,
});

const valueAxis = (extra) => ({
  type: "value",
  axisLabel: { ...baseText, fontSize: 11, formatter: axisShort },
  splitLine: { lineStyle: { color: GRID_LINE } },
  minInterval: 1,
  ...extra,
});

const categoryAxis = (data, extra) => ({
  type: "category",
  data,
  axisLabel: { ...baseText, fontSize: 11 },
  axisLine: { lineStyle: { color: "#D9D9D9" } },
  axisTick: { show: false },
  ...extra,
});

// Total Disputes line, from disputesTrend(). In the yearly view
// `selectedYear` is drawn larger (Summary year filter).
export const disputesTrendOption = (trend, selectedYear) => {
  const rows = (trend && trend.rows) || [];
  const monthly = !!(trend && trend.monthly);
  return {
  textStyle: baseText,
  grid: { left: 8, right: 24, top: 16, bottom: 8, containLabel: true },
  tooltip: tooltip({
    trigger: "axis",
    formatter: (params) => {
      const p = params[0];
      const label = monthly ? `${p.name} ${trend.year}` : p.name;
      return `${label}<br/>${p.marker}Total Disputes <b>${formatCount(p.value)}</b>`;
    },
  }),
  xAxis: categoryAxis(
    rows.map((r) => r.label),
    { boundaryGap: rows.length < 2 }
  ),
  yAxis: valueAxis({ scale: !monthly && rows.length > 1 }),
  series: [
    {
      name: "Total Disputes",
      type: "line",
      data: rows.map((r) => {
        const picked = !monthly && `${r.year}` === `${selectedYear}`;
        return {
          value: num(r.disputes),
          symbolSize: picked ? 14 : 8,
          itemStyle: picked
            ? { color: "#A9521F", borderColor: "#FFFFFF", borderWidth: 2 }
            : undefined,
        };
      }),
      symbol: "circle",
      lineStyle: { color: ORANGE, width: 3 },
      itemStyle: { color: ORANGE },
      areaStyle: { color: "rgba(236, 141, 87, 0.12)" },
      cursor: monthly ? "default" : "pointer",
    },
  ],
  };
};

// Donut: items are { name, value }. The legend is drawn by the page as an
// HTML list under the chart (DonutChart), so it can grow with the number of
// items instead of overlapping the ring. Only slices big enough to hold a
// label get one; every item has its count and % in the list and tooltip.
export const donutOption = (items = []) => ({
  textStyle: baseText,
  color: CHART_COLORS,
  tooltip: tooltip({
    trigger: "item",
    formatter: (p) =>
      `${p.marker}${p.name}<br/><b>${formatCount(p.value)}</b> (${p.percent}%)`,
  }),
  series: [
    {
      type: "pie",
      radius: ["33%", "51%"],
      center: ["50%", "50%"],
      avoidLabelOverlap: true,
      minShowLabelAngle: 14,
      labelLayout: { hideOverlap: true, moveOverlap: "shiftY" },
      itemStyle: { borderColor: "#FFFFFF", borderWidth: 2 },
      emphasis: { scaleSize: 6 },
      label: {
        ...baseText,
        fontSize: 10,
        lineHeight: 13,
        overflow: "none",
        formatter: (p) => `${formatShort(p.value)}\n(${p.percent}%)`,
      },
      // the line leaves the ring with room, so the text never touches it
      labelLine: { length: 10, length2: 6, minTurnAngle: 120 },
      data: items.map((i) => ({ name: i.name, value: num(i.value) })),
    },
  ],
});

// Resolved vs Unresolved for the selected date range.
export const resolvedOption = (counts) => {
  const resolved = num(counts && counts.resolved);
  const unresolved = num(counts && counts.unresolved);
  return {
    textStyle: baseText,
    grid: { left: 8, right: 16, top: 24, bottom: 8, containLabel: true },
    tooltip: tooltip({
      trigger: "item",
      formatter: (p) => `${p.marker}${p.name}: <b>${formatCount(p.value)}</b>`,
    }),
    xAxis: categoryAxis(["Resolved", "Unresolved"]),
    yAxis: valueAxis(),
    series: [
      {
        type: "bar",
        barMaxWidth: 48,
        label: {
          show: true,
          position: "top",
          ...baseText,
          fontSize: 11,
          formatter: (p) => formatCount(p.value),
        },
        data: [
          { value: resolved, itemStyle: { color: ORANGE } },
          { value: unresolved, itemStyle: { color: TEXT } },
        ],
      },
    ],
  };
};

// Disputes Segmentation by Year: horizontal stacked bars, one row per year,
// one segment per channel, the year's total at the end of each bar.
// palette indexes too light for white text (peach, grey, pale tints)
const LIGHT_FILLS = new Set([2, 4, 5, 8, 9]);

export const segmentationOption = (segmentation) => {
  const years = ((segmentation && segmentation.years) || []).map((y) => `${y}`);
  const series = (segmentation && segmentation.series) || [];
  const totals = years.map((_, i) =>
    series.reduce((sum, s) => sum + num(s.data && s.data[i]), 0)
  );
  const max = Math.max(1, ...totals);
  return {
    textStyle: baseText,
    color: CHART_COLORS,
    grid: { left: 8, right: 56, top: 8, bottom: 32, containLabel: true },
    legend: {
      bottom: 0,
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { ...baseText, fontSize: 11 },
      data: series.map((s) => s.name),
    },
    tooltip: tooltip({
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: (params) => {
        const rows = params.filter((p) => p.seriesName !== "__total");
        const i = rows.length ? rows[0].dataIndex : 0;
        return (
          `<b>${years[i]}</b> — ${formatCount(totals[i])}<br/>` +
          rows
            .map((p) => `${p.marker}${p.seriesName}: ${formatCount(p.value)}`)
            .join("<br/>")
        );
      },
    }),
    xAxis: valueAxis(),
    yAxis: categoryAxis(years, { inverse: true }),
    series: [
      ...series.map((s, si) => ({
        name: s.name,
        type: "bar",
        stack: "total",
        barMaxWidth: 26,
        label: {
          show: true,
          // dark text on the light / grey palette colours, white on the dark ones
          color: LIGHT_FILLS.has(si % CHART_COLORS.length) ? "#2F2F2F" : "#FFFFFF",
          fontFamily: FONT,
          fontSize: 10,
          // only label segments wide enough to hold the text
          formatter: (p) => (num(p.value) / max >= 0.012 ? formatShort(p.value) : ""),
        },
        data: (s.data || []).map(num),
      })),
      {
        name: "__total",
        type: "bar",
        stack: "total",
        silent: true,
        itemStyle: { color: "transparent" },
        label: {
          show: true,
          position: "right",
          fontFamily: FONT,
          fontSize: 11,
          fontWeight: 600,
          color: "#FFFFFF",
          backgroundColor: TEXT,
          borderRadius: 4,
          padding: [2, 5],
          formatter: (p) => formatShort(totals[p.dataIndex]),
        },
        data: years.map(() => 0),
      },
    ],
  };
};

// City wise - Top 10 Cities.
export const topCitiesOption = (rows = []) => ({
  textStyle: baseText,
  grid: { left: 8, right: 16, top: 24, bottom: 8, containLabel: true },
  tooltip: tooltip({
    trigger: "axis",
    axisPointer: { type: "shadow" },
    valueFormatter: (v) => formatCount(v),
  }),
  xAxis: categoryAxis(
    rows.map((r) => r.name),
    // tilted so all ten names fit, even in a narrow window
    { axisLabel: { ...baseText, fontSize: 11, interval: 0, rotate: 35, margin: 10 } }
  ),
  yAxis: valueAxis(),
  series: [
    {
      name: "Disputes",
      type: "bar",
      barMaxWidth: 40,
      itemStyle: { color: ORANGE, borderRadius: [4, 4, 0, 0] },
      label: {
        show: true,
        position: "top",
        ...baseText,
        fontSize: 10,
        formatter: (p) => formatShort(p.value),
      },
      data: rows.map((r) => num(r.disputes)),
    },
  ],
});

// Quarter wise Comparison: Q1..Q4 on the x-axis, one bar per year. Quarters
// without cases are 0. `rows` = disputesByQuarter [{ year, quarter, disputes }].
export const quarterOption = (rows = []) => {
  const years = [...new Set(rows.map((r) => Number(r.year)))].sort((a, b) => a - b);
  const value = (year, q) => {
    const hit = rows.find((r) => Number(r.year) === year && Number(r.quarter) === q);
    return hit ? num(hit.disputes) : 0;
  };
  return {
    textStyle: baseText,
    color: CHART_COLORS,
    grid: { left: 8, right: 16, top: 40, bottom: 8, containLabel: true },
    legend: { top: 0, textStyle: { ...baseText, fontSize: 11 }, itemWidth: 12, itemHeight: 8 },
    tooltip: tooltip({
      trigger: "axis",
      axisPointer: { type: "shadow" },
      valueFormatter: (v) => formatCount(v),
    }),
    xAxis: categoryAxis(["Q1", "Q2", "Q3", "Q4"]),
    yAxis: valueAxis(),
    series: years.map((year) => ({
      name: `${year}`,
      type: "bar",
      barMaxWidth: 28,
      itemStyle: { borderRadius: [4, 4, 0, 0] },
      label: {
        show: years.length <= 3,
        position: "top",
        ...baseText,
        fontSize: 10,
        formatter: (p) => (p.value ? formatShort(p.value) : ""),
      },
      data: [1, 2, 3, 4].map((q) => value(year, q)),
    })),
  };
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Rows for the "Total Disputes" line. When the data covers one calendar year
// (a FromDate/ToDate in the same year, or only one year has cases) and the
// response has `disputesByMonth`, the x-axis is that year's months (missing
// months = 0, limited to the date range); otherwise it's years.
//   -> { monthly, year, rows: [{ label, disputes, year }] }
export const disputesTrend = (data, range = {}) => {
  const byYear = (data && data.disputesByYear) || [];
  const byMonth = data && data.disputesByMonth;
  const fromYear = range.FromDate ? Number(range.FromDate.slice(0, 4)) : null;
  const toYear = range.ToDate ? Number(range.ToDate.slice(0, 4)) : null;
  const year =
    fromYear && fromYear === toYear
      ? fromYear
      : byYear.length === 1
      ? Number(byYear[0].year)
      : null;

  if (year && Array.isArray(byMonth)) {
    const first = fromYear === year ? Number(range.FromDate.slice(4, 6)) : 1;
    const last = toYear === year ? Number(range.ToDate.slice(4, 6)) : 12;
    const rows = [];
    for (let m = first; m <= last; m++) {
      const hit = byMonth.find((r) => Number(r.year) === year && Number(r.month) === m);
      rows.push({ label: MONTHS[m - 1], disputes: hit ? num(hit.disputes) : 0, year });
    }
    return { monthly: true, year, rows };
  }
  return {
    monthly: false,
    year: null,
    rows: byYear.map((r) => ({ label: `${r.year}`, disputes: num(r.disputes), year: r.year })),
  };
};
