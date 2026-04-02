import { formatCurrency } from '../utils/finance'

function TrendChart({ series }) {
  if (!series.length) {
    return <div className="trend-chart-empty">No chart data yet. Add transactions to build a monthly balance view.</div>
  }

  const chartWidth = 720
  const chartHeight = 280
  const padding = 28
  const balances = series.map((item) => item.balance)
  const minBalance = Math.min(...balances)
  const maxBalance = Math.max(...balances)
  const balanceRange = maxBalance - minBalance || 1
  const xStep = series.length > 1 ? (chartWidth - padding * 2) / (series.length - 1) : 0

  const plottedPoints = series.map((item, index) => {
    const x = padding + index * xStep
    const y = chartHeight - padding - ((item.balance - minBalance) / balanceRange) * (chartHeight - padding * 2)

    return {
      ...item,
      x,
      y,
    }
  })

  const linePath = plottedPoints
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
    .join(' ')
  const firstPoint = plottedPoints[0]
  const lastPoint = plottedPoints[plottedPoints.length - 1]
  const areaPath = `${linePath} L ${lastPoint.x} ${chartHeight - padding} L ${firstPoint.x} ${chartHeight - padding} Z`
  const horizontalGuides = Array.from({ length: 4 }, (_, index) => {
    const y = padding + ((chartHeight - padding * 2) / 3) * index
    return y
  })

  return (
    <div className="trend-chart">
      <div className="chart-meta">
        <div className="chart-meta-block">
          <span>Peak balance</span>
          <strong>{formatCurrency(maxBalance)}</strong>
        </div>
        <div className="chart-meta-block">
          <span>Lowest point</span>
          <strong>{formatCurrency(minBalance)}</strong>
        </div>
      </div>

      <svg className="chart-frame" viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img" aria-label="Balance trend chart">
        <defs>
          <linearGradient id="balanceGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgba(15, 118, 110, 0.35)" />
            <stop offset="100%" stopColor="rgba(15, 118, 110, 0.03)" />
          </linearGradient>
        </defs>

        {horizontalGuides.map((guide) => (
          <line key={guide} className="chart-grid-line" x1={padding} x2={chartWidth - padding} y1={guide} y2={guide} />
        ))}

        <path className="chart-area" d={areaPath} />
        <path className="chart-line" d={linePath} />

        {plottedPoints.map((point) => (
          <circle key={point.key} className="chart-point" cx={point.x} cy={point.y} r="5.5" />
        ))}
      </svg>

      <div className="chart-axis" aria-hidden="true">
        {series.map((item) => (
          <span key={item.key} className="chart-axis-label">
            {item.label}
          </span>
        ))}
      </div>
    </div>
  )
}

export default TrendChart
