import { lazy, Suspense } from "react";
import Loader from "./Loader";
// Plotly is large, so it loads only when a chart is shown
const PlotlyChart = lazy(() => import("./PlotlyChart"));
export default function Chart(props) { return <Suspense fallback={<Loader />}><PlotlyChart {...props} /></Suspense>; }
