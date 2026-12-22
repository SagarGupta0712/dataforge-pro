import {
  Chart as ChartJS,
  CategoryScale, LinearScale,
  BarElement, LineElement, PointElement, ArcElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js'
import { Bar, Line, Doughnut, Scatter } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale, LinearScale,
  BarElement, LineElement, PointElement, ArcElement,
  Title, Tooltip, Legend, Filler,
)

const baseOpts = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { ticks: { color: '#4a5d73', font: { size: 10 } }, grid: { color: 'rgba(42,53,69,0.4)' } },
    y: { ticks: { color: '#4a5d73', font: { size: 10 } }, grid: { color: 'rgba(42,53,69,0.4)' } },
  },
}

const noScales = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: true, labels: { color: '#8fa0b5', font: { size: 11 }, boxWidth: 12 } } } }

export default function ChartBox({ chart }) {
  if (!chart) return null
  const { type, title, subtitle, labels, datasets } = chart

  const data = { labels, datasets }

  return (
    <div className="chart-box fade-in">
      <div className="chart-title">{title}</div>
      <div className="chart-subtitle">{subtitle}</div>
      <div className="chart-container">
        {type === 'bar'      && <Bar      data={data} options={baseOpts} />}
        {type === 'line'     && <Line     data={{ ...data, datasets: data.datasets.map(d => ({ ...d, fill: true, tension: 0.4, pointRadius: 2 })) }} options={baseOpts} />}
        {type === 'doughnut' && <Doughnut data={data} options={{ ...noScales, cutout: '58%' }} />}
        {type === 'scatter'  && <Scatter  data={data} options={{ ...baseOpts, plugins: { legend: { display: false } } }} />}
      </div>
    </div>
  )
}
