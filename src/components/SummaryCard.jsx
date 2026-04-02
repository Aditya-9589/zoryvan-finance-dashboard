import { formatCurrency } from '../utils/finance'

const toneIcons = {
  balance: 'Rs',
  income: 'In',
  expense: 'Out',
  neutral: '%',
}

function SummaryCard({ title, value, note, tone, isCompact = false }) {
  const formattedValue = isCompact ? value : formatCurrency(value)

  return (
    <article className={`summary-card panel summary-card-${tone}`}>
      <div className="summary-card-header">
        <h3>{title}</h3>
        <span className="summary-icon" aria-hidden="true">
          {toneIcons[tone]}
        </span>
      </div>
      <p className="summary-value">{formattedValue}</p>
      <p className="summary-note">{note}</p>
    </article>
  )
}

export default SummaryCard
