import { useMemo } from "react";
import Plotly from "plotly.js-basic-dist";
import createPlotlyComponent from "react-plotly.js/factory";
import { useTheme } from "../context/ThemeContext";

const Plot = createPlotlyComponent(Plotly);

const CHART_PALETTES = {
  obsidian: { c1: "#38bdf8", c2: "#818cf8", text: "#8490a3", grid: "rgba(255,255,255,0.08)", hoverBg: "#151a23", hoverInk: "#eef1f6" },
  graphite: { c1: "#93c5fd", c2: "#a1a1aa", text: "#8b92a0", grid: "rgba(255,255,255,0.09)", hoverBg: "#262a31", hoverInk: "#eceef2" },
  arctic: { c1: "#1d4ed8", c2: "#0284c7", text: "#5b6779", grid: "rgba(15,23,42,0.08)", hoverBg: "#0f172a", hoverInk: "#ffffff" },
  ocean: { c1: "#2dd4bf", c2: "#38bdf8", text: "#7697b3", grid: "rgba(148,210,255,0.1)", hoverBg: "#112940", hoverInk: "#e6f2fa" },
  emerald: { c1: "#34d399", c2: "#a7f3d0", text: "#789687", grid: "rgba(167,243,208,0.1)", hoverBg: "#152820", hoverInk: "#e7f3ec" },
  sand: { c1: "#c2410c", c2: "#d97706", text: "#706154", grid: "rgba(41,31,21,0.08)", hoverBg: "#1c1612", hoverInk: "#fffdf9" },
  frost: { c1: "#7dd3fc", c2: "#a5b4fc", text: "#788ea8", grid: "rgba(186,230,253,0.09)", hoverBg: "#1c2737", hoverInk: "#e6effa" },
  rose: { c1: "#be123c", c2: "#9333ea", text: "#765a65", grid: "rgba(54,18,32,0.08)", hoverBg: "#1f1016", hoverInk: "#ffffff" },
  amber: { c1: "#f59e0b", c2: "#fb923c", text: "#968773", grid: "rgba(253,230,138,0.09)", hoverBg: "#241d17", hoverInk: "#f5efe6" },
  mint: { c1: "#0f766e", c2: "#0284c7", text: "#58756f", grid: "rgba(15,41,36,0.08)", hoverBg: "#0f2420", hoverInk: "#ffffff" },
  indigo: { c1: "#818cf8", c2: "#38bdf8", text: "#828db5", grid: "rgba(165,180,252,0.09)", hoverBg: "#1a2038", hoverInk: "#eef0fb" },
  lavender: { c1: "#6d28d9", c2: "#0284c7", text: "#6e6487", grid: "rgba(46,16,101,0.08)", hoverBg: "#1b1330", hoverInk: "#ffffff" },
  crimson: { c1: "#f43f5e", c2: "#fb923c", text: "#9b8187", grid: "rgba(251,113,133,0.09)", hoverBg: "#271b1e", hoverInk: "#f7eef0" },
  sage: { c1: "#3f6212", c2: "#0f766e", text: "#67755e", grid: "rgba(34,48,28,0.08)", hoverBg: "#1c2418", hoverInk: "#ffffff" },
};

export default function PlotlyChart({ data, layout, height = 270 }) {
  const { theme } = useTheme();
  const p = CHART_PALETTES[theme] || CHART_PALETTES.obsidian;

  const themedData = useMemo(
    () =>
      data.map((trace, i) => {
        const col = trace._series === "secondary" || i === 1 ? p.c2 : p.c1;
        if (trace.type === "bar") {
          return {
            ...trace,
            marker: { color: col, opacity: 0.9, ...trace.marker },
          };
        }
        if (trace.type === "scatter") {
          return {
            ...trace,
            line: { color: col, width: 2.5, ...trace.line },
            marker: { color: col, size: 7, ...trace.marker },
          };
        }
        return trace;
      }),
    [data, p]
  );

  return (
    <Plot
      data={themedData}
      useResizeHandler
      style={{ width: "100%", height }}
      config={{ displayModeBar: false, responsive: true }}
      layout={{
        autosize: true,
        margin: { l: 44, r: 16, t: 12, b: 48, ...(layout?.margin || {}) },
        paper_bgcolor: "rgba(0,0,0,0)",
        plot_bgcolor: "rgba(0,0,0,0)",
        font: { family: "DM Sans, sans-serif", size: 12, color: p.text },
        hoverlabel: {
          bgcolor: p.hoverBg,
          bordercolor: p.grid,
          font: { color: p.hoverInk, family: "DM Sans, sans-serif", size: 12 },
        },
        xaxis: {
          gridcolor: p.grid,
          zerolinecolor: p.grid,
          tickfont: { color: p.text },
          ...(layout?.xaxis || {}),
        },
        yaxis: {
          gridcolor: p.grid,
          zerolinecolor: p.grid,
          tickfont: { color: p.text },
          ...(layout?.yaxis || {}),
        },
      }}
    />
  );
}
