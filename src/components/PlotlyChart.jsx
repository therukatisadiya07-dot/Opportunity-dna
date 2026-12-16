import Plotly from "plotly.js-basic-dist";
import createPlotlyComponent from "react-plotly.js/factory";
const Plot = createPlotlyComponent(Plotly);

export default function PlotlyChart({ data, layout }) {
  return (
    <Plot data={data} useResizeHandler style={{ width: "100%", height: 260 }}
      config={{ displayModeBar: false, responsive: true }}
      layout={{ autosize: true, margin: { l: 40, r: 10, t: 10, b: 50 }, paper_bgcolor: "rgba(0,0,0,0)",
        plot_bgcolor: "rgba(0,0,0,0)", font: { family: "Inter, sans-serif", size: 12 }, ...layout }} />
  );
}
