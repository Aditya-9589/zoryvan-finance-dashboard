import { formatCurrency } from '../utils/finance'

function SpendingBreakdown({ breakdown }) {
  if (!breakdown.length) {
    return <div className="trend-chart-empty">No recent expense data available for the spending breakdown.</div>
  }

  const total = breakdown[0].total
  const radius = 42
  const circumference = 2 * Math.PI * radius
  const segmentData = breakdown.reduce(
    (collection, item) => {
      const dashLength = (item.amount / total) * circumference

      return {
        segments: [
          ...collection.segments,
          {
            ...item,
            dashLength,
            dashOffset: collection.offset,
          },
        ],
        offset: collection.offset + dashLength,
      }
    },
    { segments: [], offset: 0 },
  )
  const segments = segmentData.segments

  return (
    <div className="breakdown">
      <div className="donut-layout">
        <div className="donut-wrap">
          <svg className="donut-chart" viewBox="0 0 120 120" role="img" aria-label="Spending breakdown donut chart">
            <circle className="donut-track" cx="60" cy="60" r={radius} />
            {segments.map((segment) => (
              <circle
                key={segment.category}
                className="donut-ring"
                cx="60"
                cy="60"
                r={radius}
                stroke={segment.color}
                strokeDasharray={`${segment.dashLength} ${circumference - segment.dashLength}`}
                strokeDashoffset={-segment.dashOffset}
              />
            ))}
          </svg>
          <div className="donut-center">
            <span>Total spend</span>
            <strong>{formatCurrency(total)}</strong>
          </div>
        </div>

        <div className="breakdown-list">
          {breakdown.map((item) => (
            <div key={item.category} className="breakdown-item">
              <span className="breakdown-swatch" style={{ backgroundColor: item.color }} aria-hidden="true" />
              <div className="breakdown-details">
                <div className="breakdown-label-row">
                  <strong>{item.category}</strong>
                  <span>{item.share}%</span>
                </div>
                <div className="breakdown-bar">
                  <div
                    className="breakdown-fill"
                    style={{ width: `${item.share}%`, backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                </div>
              </div>
              <span className="breakdown-value">{formatCurrency(item.amount)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default SpendingBreakdown
