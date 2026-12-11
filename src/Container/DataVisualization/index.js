// The dashboard (and Apache ECharts, ~200 kB gzipped) loads only when a
// Data Visualization route is opened, not with the rest of the app.
import React, { Suspense, lazy } from "react";
import { Spin } from "antd";

const DataVisualizationPage = lazy(() => import("./data-visualization"));

const DataVisualization = () => (
  <Suspense fallback={<Spin className="u-display-flex u-justify-content-center u-margin-top-22px" />}>
    <DataVisualizationPage />
  </Suspense>
);

export default DataVisualization;
