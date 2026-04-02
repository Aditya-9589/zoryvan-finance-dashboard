import { formatDate, formatTransactionAmount } from '../utils/finance'

function TransactionsList({ transactions, role, hasFilters, onEdit, onReset }) {
  if (!transactions.length) {
    return (
      <div className="empty-state">
        <h3>No transactions match the current view</h3>
        <p>
          {hasFilters
            ? 'Try resetting the filters or broadening the search to bring entries back.'
            : 'Add a transaction in Admin mode to start building the ledger.'}
        </p>
        {hasFilters ? (
          <button type="button" className="button button-primary" onClick={onReset}>
            Clear filters
          </button>
        ) : null}
      </div>
    )
  }

  return (
    <div className="transactions-list">
      <div className="transaction-head" aria-hidden="true">
        <span>Date</span>
        <span>Details</span>
        <span>Category</span>
        <span>Type</span>
        <span>Amount</span>
        <span>Account</span>
        <span>Action</span>
      </div>

      {transactions.map((transaction) => (
        <article key={transaction.id} className="transaction-row">
          <div data-label="Date" className="transaction-muted">
            {formatDate(transaction.date)}
          </div>

          <div data-label="Details" className="transaction-main">
            <strong>{transaction.merchant}</strong>
            <span>{transaction.note}</span>
          </div>

          <div data-label="Category">
            <span className="tag">{transaction.category}</span>
          </div>

          <div data-label="Type">
            <span className={`type-pill type-pill-${transaction.type}`}>{transaction.type}</span>
          </div>

          <div data-label="Amount" className={transaction.type === 'income' ? 'amount-positive' : 'amount-negative'}>
            {formatTransactionAmount(transaction)}
          </div>

          <div data-label="Account" className="transaction-muted">
            {transaction.account}
          </div>

          <div data-label="Action">
            {role === 'admin' ? (
              <button type="button" className="row-action" onClick={() => onEdit(transaction)}>
                Edit
              </button>
            ) : (
              <span className="row-action-static">View only</span>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}

export default TransactionsList
