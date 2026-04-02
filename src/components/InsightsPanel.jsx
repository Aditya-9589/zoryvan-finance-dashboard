function InsightsPanel({ insights }) {
  return (
    <div className="insights-grid">
      {insights.map((insight) => (
        <article key={insight.title} className="insight-card">
          <p className="insight-label">{insight.title}</p>
          <p className="insight-value">{insight.value}</p>
          <p className="insight-detail">{insight.detail}</p>
        </article>
      ))}
    </div>
  )
}

export default InsightsPanel
