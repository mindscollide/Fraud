// Data Visualization dashboard ("Fraud Digitization Insights"), System Admin
// and MIS Manager only. One component serves four routes:
//   /Fraud/DataVisualization             Summary (all channels)
//   /Fraud/DataVisualization/CreditCard  channel screen, TTID 1
//   /Fraud/DataVisualization/DebitCard   channel screen, TTID 2
//   /Fraud/DataVisualization/BBKonnect   channel screen, TTID 5
// ADC and Non API have no dashboard data in the backend yet, so their tabs are
// shown disabled. The date range lives in the URL (?from=yyyyMMdd&to=yyyyMMdd;
// none = the last 5 years, empty = all dates) so it survives switching tabs
// and a reload. The data re-loads every 45 s
// while the browser tab is visible (the backend has no push channel).
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { DatePicker, Spin, Tooltip } from "antd";
import { ArrowLeftOutlined, ReloadOutlined, CloseOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { Table } from "../../Components/Elements";
import {
  fetchDashboardSummary,
  fetchDashboardChannel,
} from "../../store/actions/dashboard-actions";
import EChart, { CHART_COLORS } from "./echart";
import {
  formatCount,
  formatAmount,
  formatShort,
  disputesTrend,
  disputesTrendOption,
  donutOption,
  quarterOption,
  resolvedOption,
  segmentationOption,
  topCitiesOption,
} from "./chart-options";
import styles from "./data-visualization.module.css";

dayjs.extend(customParseFormat);

const BASE = "/Fraud/DataVisualization";
const REFRESH_MS = 45000;
const API_DATE = "YYYYMMDD";

// Tab order follows the design. `ttid: null` = Summary; `slug: null` = no data yet.
const TABS = [
  { label: "Summary", slug: "", ttid: null },
  { label: "Credit Card", slug: "CreditCard", ttid: 1, title: "Credit Card Dispute" },
  { label: "Debit Card", slug: "DebitCard", ttid: 2, title: "Debit Card Dispute" },
  // ADC cases have no fraud type: its filter buttons are case decisions
  { label: "ADC", slug: "ADC", ttid: 3, title: "ADC Dispute", filterBy: "caseDecision" },
  { label: "Non API", slug: "NonAPI", ttid: 4, title: "Non API Dispute" },
  { label: "BBKonnect", slug: "BBKonnect", ttid: 5, title: "BBKonnect Dispute" },
];

// Default date range start: 1 January four years ago, so the range covers
// the last 5 calendar years including this one. Same rule as the backend's
// defaultFromDate/defaultToDate (Fraud_Admin DashboardManager), computed here
// so the first request already carries the range.
const defaultFrom = () => dayjs().subtract(4, "year").startOf("year").format(API_DATE);

const allowedTypes = () => {
  try {
    return JSON.parse(localStorage.getItem("allowedTransactionTypes")) || [];
  } catch (e) {
    return [];
  }
};

// "20261209143005" -> "14:30:05"
const generatedTime = (generatedAt) => {
  const d = dayjs(`${generatedAt || ""}`, "YYYYMMDDHHmmss", true);
  return d.isValid() ? d.format("DD-MM-YYYY HH:mm:ss") : "";
};

// Loads `load()` now and whenever `key` changes, then every REFRESH_MS while
// the browser tab is visible; coming back to the tab refreshes if it's stale.
const usePolling = (load, key) => {
  const loadRef = useRef(load);
  loadRef.current = load;
  const last = useRef(0);

  useEffect(() => {
    const run = (background) => {
      last.current = Date.now();
      loadRef.current(background);
    };
    run(false);
    const id = setInterval(() => {
      if (!document.hidden) run(true);
    }, REFRESH_MS);
    const onVisible = () => {
      if (!document.hidden && Date.now() - last.current >= REFRESH_MS) run(true);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [key]);

  return useCallback(() => {
    last.current = Date.now();
    loadRef.current(false);
  }, []);
};

// Runs requests so that only the newest one's answer is applied (a slow poll
// can't overwrite a newer filter's result), and none after unmount.
const useLatest = () => {
  const seq = useRef(0);
  useEffect(() => () => {
    seq.current += 1;
  }, []);
  return useCallback(async (promise, apply) => {
    const mine = ++seq.current;
    const result = await promise;
    if (mine === seq.current) apply(result);
  }, []);
};

// Keeps the last good data; `error` is the last failure's message.
const useDashboardData = () => {
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  const latest = useLatest();
  const run = useCallback(
    (promise, background, pick = (r) => r) => {
      if (!background) setState((prev) => ({ ...prev, loading: true }));
      return latest(promise, (result) => {
        setState((prev) =>
          result.ok
            ? { data: pick(result), loading: false, error: "" }
            : { ...prev, loading: false, error: result.message }
        );
      });
    },
    [latest]
  );
  return [state, run];
};

/* ---------------------------------- pieces --------------------------------- */

const Panel = ({ title, children, className, extra }) => (
  <div className={`${styles.card} ${className || ""}`}>
    {title ? (
      <div className={styles.panelHeader}>
        <span className={styles.panelTitle}>{title}</span>
        {extra}
      </div>
    ) : null}
    {children}
  </div>
);

const Kpis = ({ data }) => (
  <div className={styles.kpis}>
    <div className={styles.card}>
      <div className={styles.kpiValue}>{formatCount(data.totalDisputes)}</div>
      <div className={styles.kpiLabel}>Total Disputes</div>
    </div>
    <Tooltip title={formatAmount(data.totalTransactionAmount)}>
      <div className={styles.card}>
        <div className={styles.kpiValue}>{formatShort(data.totalTransactionAmount)}</div>
        <div className={styles.kpiLabel}>Total Transaction Amount</div>
      </div>
    </Tooltip>
    <Tooltip title={formatAmount(data.totalDisputeAmount)}>
      <div className={styles.card}>
        <div className={styles.kpiValue}>{formatShort(data.totalDisputeAmount)}</div>
        <div className={styles.kpiLabel}>Total Exposure/Dispute Amount</div>
      </div>
    </Tooltip>
  </div>
);

// Disputes by Region: one horizontal bar split into a coloured block per
// region, each block as wide as its share of the disputes, with the region
// name and count inside ("Central 12,127 | North 7,224 | South 3,246").
// "Not Specified" is kept as its own block so the blocks add up to the total.
// `rows` = byRegion (shown in REGION_ORDER); hidden when there's none.
const LIGHT_COLORS = ["#F0BA94", "#F7D3B8", "#FCE3D2", "#BFBFBF"];
// Fixed order (and so a fixed colour per region) wherever the strip is shown;
// a region not in this list goes after these, in the order it arrived.
const REGION_ORDER = ["Central", "North", "South", "East", "West", "Not Specified"];
const regionRank = (name) => {
  const i = REGION_ORDER.findIndex((n) => n.toLowerCase() === String(name || "").trim().toLowerCase());
  return i === -1 ? REGION_ORDER.length : i;
};
const RegionStrip = ({ rows }) => {
  const list = (rows || [])
    .filter((r) => Number(r.disputes) > 0)
    .map((r, i) => ({ r, i }))
    .sort((a, b) => regionRank(a.r.name) - regionRank(b.r.name) || a.i - b.i)
    .map(({ r }) => r);
  const total = list.reduce((sum, r) => sum + Number(r.disputes), 0);
  if (!total) return null;
  return (
    <div className={`${styles.card} ${styles.regionStrip}`}>
      <div className={styles.regionBody}>
      <div className={styles.regionBar}>
        {list.map((r, i) => {
          const color = CHART_COLORS[i % CHART_COLORS.length];
          const share = ((Number(r.disputes) / total) * 100).toFixed(1);
          return (
            <div
              key={r.name}
                className={`${styles.regionBlock} ${LIGHT_COLORS.includes(color) ? styles.regionBlockLight : ""}`}
                // width = share of the disputes; colour = chart palette
                style={{
                  flexGrow: Number(r.disputes),
                  backgroundColor: color,
                  // a block of 3%+ never gets narrower than its own text
                  minWidth: share >= 3 ? "max-content" : undefined,
                }}
                title={`${r.name}: ${formatCount(r.disputes)} (${share}%)`}
              >
                {/* name, then count with its percentage, on one line like every block;
                    a block of 3%+ is kept wide enough to show both */}
                {share >= 3 ? <span className={styles.regionName}>{r.name}</span> : null}
                {share >= 3 ? (
                  <span className={styles.regionValue}>{`${formatCount(r.disputes)} (${share}%)`}</span>
                ) : null}
              </div>
          );
        })}
      </div>
      </div>
    </div>
  );
};

const Empty = () => <div className={styles.empty}>No data for the selected dates</div>;

// Renders the chart, or "No data" when there's nothing to draw.
const Chart = ({ hasData, option, className, onEvents }) =>
  hasData ? (
    <EChart option={option} className={className} onEvents={onEvents} />
  ) : (
    <Empty />
  );

// Donut with its legend as a list underneath: one row per item (colour,
// name, count, %), wrapping as needed; hovering a row highlights the slice.
const DonutChart = ({ items, onSliceClick }) => {
  const instance = useRef(null);
  const option = useMemo(() => donutOption(items), [items]);
  const total = items.reduce((sum, i) => sum + (Number(i.value) || 0), 0);
  if (!(total > 0)) return <Empty />;
  const highlight = (type, dataIndex) =>
    instance.current && instance.current.dispatchAction({ type, seriesIndex: 0, dataIndex });
  return (
    <>
      <EChart
        option={option}
        className={styles.chartDonut}
        instanceRef={instance}
        onEvents={onSliceClick ? { click: onSliceClick } : undefined}
      />
      <ul className={styles.legend}>
        {items.map((item, i) => (
          <li
            key={`${item.name}-${i}`}
            className={`${styles.legendItem} ${onSliceClick ? styles.legendClickable : ""}`}
            title={`${item.name}: ${formatCount(item.value)}`}
            onMouseEnter={() => highlight("highlight", i)}
            onMouseLeave={() => highlight("downplay", i)}
            onClick={onSliceClick ? () => onSliceClick({ dataIndex: i, name: item.name }) : undefined}
          >
            <span
              className={styles.legendSwatch}
              // the slice's colour, from the chart palette
              style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
            />
            <span className={styles.legendName}>{item.name}</span>
            <span className={styles.legendValue}>
              {formatShort(item.value)} ({((Number(item.value) / total) * 100).toFixed(1)}%)
            </span>
          </li>
        ))}
      </ul>
    </>
  );
};

const toItems = (rows) => (rows || []).map((r) => ({ name: r.name, value: r.disputes }));

const trendTitle = (trend) =>
  trend.monthly ? `Total Disputes by Month (${trend.year})` : "Total Disputes by Year";

const hasAny = (rows, key) => (rows || []).some((r) => Number(r[key]) > 0);

const bucketColumns = [
  { title: "Days", dataIndex: "days", key: "days", className: styles.nowrap },
  {
    title: "# of Cases",
    dataIndex: "cases",
    key: "cases",
    align: "right",
    render: (v) => formatCount(v),
  },
  {
    title: "Exposure/Dispute Amount",
    dataIndex: "disputeAmount",
    key: "disputeAmount",
    align: "right",
    render: (v) => formatAmount(v),
  },
];

// Case Closed TAT / Aging: the day buckets plus a Total row.
const BucketTable = ({ buckets }) => {
  const rows = [
    ...((buckets && buckets.rows) || []).map((r) => ({ ...r, key: r.days })),
    {
      key: "__total",
      days: "Total",
      cases: buckets ? buckets.totalCases : 0,
      disputeAmount: buckets ? buckets.totalDisputeAmount : 0,
    },
  ];
  return (
    <div className={styles.bucketTable}>
      <Table columns={bucketColumns} rows={rows} pagination={false} />
    </div>
  );
};

/* --------------------------------- Summary --------------------------------- */

const SummaryView = ({ header, range, navigateTo }) => {
  const dispatch = useDispatch();
  const rangeKey = `${range.FromDate}-${range.ToDate}`;
  // The year filter belongs to the date range it was picked in: a new range
  // clears it (without an extra request for the old year first).
  const [yearPick, setYearPick] = useState({ rangeKey, year: null });
  const selectedYear = yearPick.rangeKey === rangeKey ? yearPick.year : null;
  const setSelectedYear = (update) =>
    setYearPick((prev) => {
      const current = prev.rangeKey === rangeKey ? prev.year : null;
      return { rangeKey, year: typeof update === "function" ? update(current) : update };
    });
  const [state, run] = useDashboardData();

  // The year filter narrows the range to that year (within the chosen dates).
  const yearRange = (year) => ({
    FromDate: [`${year}0101`, range.FromDate].filter(Boolean).sort().pop(),
    ToDate: [`${year}1231`, range.ToDate].filter(Boolean).sort()[0],
  });

  // Year selected: the year line still shows every year in the range, the
  // rest of the page shows the selected year. Both calls run together.
  const load = (background) => {
    const calls = [dispatch(fetchDashboardSummary(range))];
    if (selectedYear) calls.push(dispatch(fetchDashboardSummary(yearRange(selectedYear))));
    const promise = Promise.all(calls).then(([all, year]) => {
      if (!all.ok) return all;
      if (year && !year.ok) return year;
      return { ok: true, data: { all: all.data, view: (year || all).data } };
    });
    return run(promise, background, (r) => r.data);
  };
  const refresh = usePolling(load, `${rangeKey}-${selectedYear}`);

  const onYearClick = (params) => {
    const year = Number(params.name);
    if (!year || trend.monthly) return;
    setSelectedYear((prev) => (prev === year ? null : year));
  };

  const { data, loading, error } = state;
  const view = data && data.view;
  const all = data && data.all;

  // A one-year range shows months. A picked year drills down to its months
  // too, when the backend sends monthly data; otherwise it stays on years
  // with the picked year highlighted.
  const trend = useMemo(() => {
    if (selectedYear && view) {
      const drill = disputesTrend(view, yearRange(selectedYear));
      if (drill.monthly) return drill;
    }
    return disputesTrend(all, range);
  }, [all, view, selectedYear, range]);
  const yearOption = useMemo(() => disputesTrendOption(trend, selectedYear), [trend, selectedYear]);
  const channelItems = useMemo(() => toItems(view && view.channels), [view]);
  // Resolved vs Unresolved for the selected range/year (older backends sent it as lastSixMonths)
  const resolved = view && (view.resolvedUnresolved || view.lastSixMonths);
  const resolvedChartOption = useMemo(() => resolvedOption(resolved), [resolved]);
  const segmentation = view && view.segmentationByYear;
  const segmentOption = useMemo(() => segmentationOption(segmentation), [segmentation]);
  const segmentYears = (segmentation && segmentation.years) || [];

  return (
    <ViewFrame
      header={header}
      loading={loading}
      error={error}
      hasData={!!data}
      generatedAt={view && view.generatedAt}
      onRefresh={refresh}
      filters={
        selectedYear ? (
          <button
            type="button"
            className={styles.yearChip}
            onClick={() => setSelectedYear(null)}
          >
            Year {selectedYear} <CloseOutlined />
          </button>
        ) : null
      }
    >
      {view ? (
        <>
          <div className={styles.grid}>
            <div className={styles.column}>
              <Kpis data={view} />
              <RegionStrip rows={view.byRegion} />
              <Panel
                title={trendTitle(trend)}
                className={styles.grow}
                extra={
                  trend.monthly ? null : (
                    <span className={styles.hint}>Click a year to filter</span>
                  )
                }
              >
                <Chart
                  hasData={hasAny(trend.rows, "disputes")}
                  option={yearOption}
                  className={`${styles.chartLine} ${trend.monthly ? "" : styles.chartClickable}`}
                  onEvents={{ axisClick: onYearClick }}
                />
              </Panel>
            </div>
            <div className={styles.column}>
              <Panel title="Disputes">
                <DonutChart
                  items={channelItems}
                  // a slice (or legend row) opens that channel's tab
                  onSliceClick={(p) => {
                    const channel = view.channels[p.dataIndex];
                    const tab = channel && TABS.find((t) => t.ttid === channel.ttid);
                    if (tab && header.tabEnabled(tab)) navigateTo(tab.slug);
                  }}
                />
              </Panel>
              <Panel title="Resolved vs Unresolved">
                <Chart
                  hasData={!!resolved && Number(resolved.resolved) + Number(resolved.unresolved) > 0}
                  option={resolvedChartOption}
                  className={styles.chartSmall}
                />
              </Panel>
            </div>
          </div>
          <Panel title="Disputes Segmentation by Year">
            {segmentYears.length ? (
              <div
                className={styles.chartSegmentation}
                // height grows with the number of years in the range
                style={{ height: `${Math.max(160, segmentYears.length * 44 + 60)}px` }}
              >
                <EChart option={segmentOption} className={styles.chartFill} />
              </div>
            ) : (
              <Empty />
            )}
          </Panel>
        </>
      ) : null}
    </ViewFrame>
  );
};

/* ------------------------------ Channel screen ------------------------------ */

const ChannelView = ({ header, tab, range, navigateTo }) => {
  const dispatch = useDispatch();
  const [fraudTypeIDs, setFraudTypeIDs] = useState([]); // [] = Select all (fraud types or case decisions)
  const [state, run] = useDashboardData();
  const byDecision = tab.filterBy === "caseDecision";

  // Year filter, as on the Summary: it belongs to the date range it was
  // picked in, so a new range clears it.
  const rangeKey = `${range.FromDate}-${range.ToDate}`;
  const [yearPick, setYearPick] = useState({ rangeKey, year: null });
  const selectedYear = yearPick.rangeKey === rangeKey ? yearPick.year : null;
  const setSelectedYear = (update) =>
    setYearPick((prev) => {
      const current = prev.rangeKey === rangeKey ? prev.year : null;
      return { rangeKey, year: typeof update === "function" ? update(current) : update };
    });
  const yearRange = (year) => ({
    FromDate: [`${year}0101`, range.FromDate].filter(Boolean).sort().pop(),
    ToDate: [`${year}1231`, range.ToDate].filter(Boolean).sort()[0],
  });

  const request = (dates) =>
    fetchDashboardChannel({
      TTID: tab.ttid,
      FromDate: dates.FromDate,
      ToDate: dates.ToDate,
      ...(byDecision ? { CaseDecisionIDs: fraudTypeIDs } : { FraudTypeIDs: fraudTypeIDs }),
    });

  // Year selected: the year line still shows every year in the range, the
  // rest of the page shows the selected year. Both calls run together.
  const load = (background) => {
    const calls = [dispatch(request(range))];
    if (selectedYear) calls.push(dispatch(request(yearRange(selectedYear))));
    const promise = Promise.all(calls).then(([whole, year]) => {
      if (!whole.ok) return whole;
      if (year && !year.ok) return year;
      return { ok: true, data: { all: whole.data, view: (year || whole).data } };
    });
    return run(promise, background, (r) => r.data);
  };
  const refresh = usePolling(
    load,
    `${tab.ttid}-${rangeKey}-${fraudTypeIDs.join(",")}-${selectedYear}`
  );

  const onYearClick = (params) => {
    const year = Number(params.name);
    if (!year || trend.monthly) return;
    setSelectedYear((prev) => (prev === year ? null : year));
  };

  const { data: loaded, loading, error } = state;
  const data = loaded && loaded.view;
  const all = loaded && loaded.all;
  // The filter buttons: fraud types, or case decisions for ADC -> { id, name }
  // (from the whole range, so the buttons don't change when a year is picked)
  const fraudTypes = useMemo(
    () =>
      byDecision
        ? ((all && all.caseDecisions) || []).map((d) => ({ ftid: d.cdeid, name: d.name }))
        : (all && all.fraudTypes) || [],
    [all, byDecision]
  );

  // Drop selected types that are no longer in the date range.
  useEffect(() => {
    if (!all || !fraudTypeIDs.length) return;
    const present = new Set(fraudTypes.map((f) => f.ftid));
    const kept = fraudTypeIDs.filter((id) => present.has(id));
    if (kept.length !== fraudTypeIDs.length) setFraudTypeIDs(kept);
  }, [all]);

  const toggleType = (ftid) =>
    setFraudTypeIDs((prev) => {
      const next = prev.includes(ftid) ? prev.filter((id) => id !== ftid) : [...prev, ftid];
      // every type picked one by one = Select all
      return next.length === fraudTypes.length ? [] : next;
    });

  // A one-year range shows months. A picked year drills down to its months.
  const trend = useMemo(() => {
    if (selectedYear && data) {
      const drill = disputesTrend(data, yearRange(selectedYear));
      if (drill.monthly) return drill;
    }
    return disputesTrend(all, range);
  }, [all, data, selectedYear, range]);
  const yearOption = useMemo(() => disputesTrendOption(trend, selectedYear), [trend, selectedYear]);
  const citiesOption = useMemo(() => topCitiesOption(data ? data.topCities : []), [data]);
  const fraudTypeItems = useMemo(() => toItems(data && data.byFraudType), [data]);
  // Resolved vs Unresolved for the selected range. Until the backend sends
  // `resolvedUnresolved` on the channel call, derive it: Case Closed TAT counts
  // the resolved cases, the rest of the total is unresolved.
  const resolved = useMemo(() => {
    if (!data) return null;
    if (data.resolvedUnresolved) return data.resolvedUnresolved;
    const done = Number(data.caseClosedTAT && data.caseClosedTAT.totalCases) || 0;
    return { resolved: done, unresolved: Math.max(0, (Number(data.totalDisputes) || 0) - done) };
  }, [data]);
  const resolvedChartOption = useMemo(() => resolvedOption(resolved), [resolved]);
  const decisionItems = useMemo(() => toItems(data && data.byCaseDecision), [data]);
  const receivedItems = useMemo(() => toItems(data && data.byCaseReceivedChannel), [data]);
  const sourceItems = useMemo(() => toItems(data && data.bySource), [data]);
  const registrationItems = useMemo(() => toItems(data && data.byRegistration), [data]);
  const quarterChartOption = useMemo(() => quarterOption(data ? data.disputesByQuarter : []), [data]);
  const branchesOption = useMemo(() => topCitiesOption(data ? data.topBranches : []), [data]);

  return (
    <ViewFrame
      header={{ ...header, showTabs: false }}
      loading={loading}
      error={error}
      hasData={!!data}
      generatedAt={data && data.generatedAt}
      onRefresh={refresh}
      filters={
        selectedYear ? (
          <button type="button" className={styles.yearChip} onClick={() => setSelectedYear(null)}>
            Year {selectedYear} <CloseOutlined />
          </button>
        ) : null
      }
      heading={
        <div className={styles.channelHeading}>
          <Tooltip title="Back to Summary">
            <button type="button" className={styles.backButton} onClick={() => navigateTo("")}>
              <ArrowLeftOutlined />
            </button>
          </Tooltip>
          <span className={styles.channelTitle}>{tab.title}</span>
        </div>
      }
    >
      {data ? (
        <>
          <div className={styles.typeFilter}>
            <button
              type="button"
              className={`${styles.toggle} ${fraudTypeIDs.length === 0 ? styles.toggleActive : ""}`}
              onClick={() => setFraudTypeIDs([])}
            >
              Select all
            </button>
            {fraudTypes.map((f) => (
              <button
                key={f.ftid}
                type="button"
                title={f.name}
                className={`${styles.toggle} ${fraudTypeIDs.includes(f.ftid) ? styles.toggleActive : ""}`}
                onClick={() => toggleType(f.ftid)}
              >
                {f.name}
              </button>
            ))}
          </div>
          <div className={styles.grid}>
            <div className={styles.column}>
              <Kpis data={data} />
              <RegionStrip rows={data.byRegion} />
              <Panel
                title={trendTitle(trend)}
                className={styles.grow}
                extra={trend.monthly ? null : <span className={styles.hint}>Click a year to filter</span>}
              >
                <Chart
                  hasData={hasAny(trend.rows, "disputes")}
                  option={yearOption}
                  className={`${styles.chartLine} ${trend.monthly ? "" : styles.chartClickable}`}
                  onEvents={{ axisClick: onYearClick }}
                />
              </Panel>
            </div>
            <div className={styles.column}>
              <Panel title="Case Closed TAT" className={styles.grow}>
                <BucketTable buckets={data.caseClosedTAT} />
              </Panel>
            </div>
            <div className={styles.column}>
              <Panel title="City wise - Top 10 Cities">
                <Chart
                  hasData={hasAny(data.topCities, "disputes")}
                  option={citiesOption}
                  className={styles.chartBar}
                />
              </Panel>
            </div>
            <div className={styles.column}>
              <Panel title="Resolved vs Unresolved" className={styles.grow}>
                <Chart
                  hasData={!!resolved && Number(resolved.resolved) + Number(resolved.unresolved) > 0}
                  option={resolvedChartOption}
                  className={styles.chartSmall}
                />
              </Panel>
            </div>
          </div>
          <div className={styles.pair}>
            <Panel title="Quarter wise Comparison">
              <Chart
                hasData={hasAny(data.disputesByQuarter, "disputes")}
                option={quarterChartOption}
                className={styles.chartBar}
              />
            </Panel>
            <Panel title="Branch wise - Top 5 Branches">
              <Chart
                hasData={hasAny(data.topBranches, "disputes")}
                option={branchesOption}
                className={styles.chartBar}
              />
            </Panel>
          </div>
          <div className={styles.donuts}>
            {[
              ["by Fraud Type", fraudTypeItems],
              ["by Case Decision", decisionItems],
              ["by Case Received Channel", receivedItems],
              ["by Source", sourceItems],
              ["New Vs Old Registration", registrationItems],
            ]
              // a donut with nothing to show (e.g. ADC has no fraud type, Non API
              // has no case decision: only "Not Specified") is left out
              .filter(([, items]) => items.some((i) => i.value > 0 && i.name !== "Not Specified"))
              .map(([title, items]) => (
                <Panel key={title} title={title}>
                  <DonutChart items={items} />
                </Panel>
              ))}
          </div>
        </>
      ) : null}
    </ViewFrame>
  );
};

/* ------------------------------ shared frame ------------------------------- */

// Page header (title or channel heading, date range, tabs, status) and the
// view body with its first-load spinner. `header` holds the page's tab and
// date-range props; each view adds its own heading and status.
const ViewFrame = ({ header, loading, error, hasData, generatedAt, onRefresh, heading, filters, children }) => (
  <div className={styles.page}>
    <DashboardHeader
      {...header}
      heading={heading}
      status={
        <div className={styles.status}>
          {filters}
          {error && hasData ? (
            <Tooltip title={error}>
              <span className={styles.statusError}>Refresh failed</span>
            </Tooltip>
          ) : null}
          {generatedAt ? (
            <span className={styles.statusTime}>Updated {generatedTime(generatedAt)}</span>
          ) : null}
          <Tooltip title="Refresh now (auto every 45 s)">
            <button type="button" className={styles.refreshButton} onClick={onRefresh}>
              <ReloadOutlined spin={loading && hasData} />
            </button>
          </Tooltip>
        </div>
      }
    />
    {error && !hasData ? (
      <div className={styles.errorBox}>{error}</div>
    ) : (
      <Spin spinning={loading && !hasData}>
        <div className={styles.body}>{children}</div>
      </Spin>
    )}
  </div>
);

// `showTabs` false (channel screens): no tab bar (the back arrow returns to
// Summary), and the status sits next to the dates instead of on its own row.
const DashboardHeader = ({ tab, tabEnabled, navigateTo, pickerValue, onRangeChange, heading, status, showTabs = true }) => (
  <div className={styles.header}>
    <div className={styles.titleRow}>
      {heading || <span className={styles.title}>Fraud Digitization Insights</span>}
      <div className={styles.datePicker}>
        <span className={styles.dateLabel}>Case Received Date</span>
        <DatePicker.RangePicker
          value={pickerValue}
          onChange={onRangeChange}
          format="DD-MM-YYYY"
          allowClear
          placeholder={["All dates", "All dates"]}
          disabledDate={(d) => d && d > dayjs().endOf("day")}
        />
        {showTabs ? null : status}
      </div>
    </div>
    {showTabs ? (
      <div className={styles.toolbar}>
        <div className={styles.tabs}>
          {TABS.map((t) => {
            const enabled = tabEnabled(t);
            const button = (
              <button
                type="button"
                disabled={!enabled}
                className={`${styles.tab} ${t === tab ? styles.tabActive : ""}`}
                onClick={() => navigateTo(t.slug)}
              >
                {t.label}
              </button>
            );
            return enabled ? (
              <React.Fragment key={t.label}>{button}</React.Fragment>
            ) : (
              <Tooltip
                key={t.label}
                title={t.slug === null ? "No dashboard data for this channel yet" : "Not assigned to you"}
              >
                <span>{button}</span>
              </Tooltip>
            );
          })}
        </div>
        {status}
      </div>
    ) : null}
  </div>
);

/* ---------------------------------- page ----------------------------------- */

const DataVisualization = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const allowed = allowedTypes();

  const slug = location.pathname.replace(/\/+$/, "").split("/").pop();
  const tab = TABS.find((t) => t.slug && t.slug === slug) || TABS[0];

  // No dates in the URL = the default, the last 5 years (1 January four
  // years back to today). Clearing the picker = all dates (?from=&to=).
  const hasRange = searchParams.has("from") || searchParams.has("to");
  const from = hasRange ? searchParams.get("from") || "" : defaultFrom();
  const to = hasRange ? searchParams.get("to") || "" : dayjs().format(API_DATE);
  const range = useMemo(() => ({ FromDate: from, ToDate: to }), [from, to]);

  const navigateTo = (tabSlug) =>
    navigate({ pathname: tabSlug ? `${BASE}/${tabSlug}` : BASE, search: location.search });

  const onRangeChange = (values) => {
    const next = new URLSearchParams(searchParams);
    if (values && values[0] && values[1]) {
      next.set("from", values[0].format(API_DATE));
      next.set("to", values[1].format(API_DATE));
    } else {
      next.set("from", "");
      next.set("to", "");
    }
    setSearchParams(next, { replace: true });
  };

  const header = {
    tab,
    navigateTo,
    onRangeChange,
    pickerValue: from && to ? [dayjs(from, API_DATE), dayjs(to, API_DATE)] : null,
    tabEnabled: (t) => t.slug !== null && (t.ttid === null || allowed.includes(t.ttid)),
  };

  return tab.ttid === null ? (
    <SummaryView header={header} range={range} navigateTo={navigateTo} />
  ) : (
    // keyed so the fraud type filter starts fresh on each channel
    <ChannelView key={tab.ttid} header={header} tab={tab} range={range} navigateTo={navigateTo} />
  );
};

export default DataVisualization;
