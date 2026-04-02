import { useEffect, useState } from 'react'

function getDefaultFormState(initialData, categories) {
  if (initialData) {
    return {
      merchant: initialData.merchant,
      date: initialData.date,
      amount: String(initialData.amount),
      category: initialData.category,
      type: initialData.type,
      account: initialData.account,
      note: initialData.note,
    }
  }

  return {
    merchant: '',
    date: new Date().toISOString().slice(0, 10),
    amount: '',
    category: categories.expense[0],
    type: 'expense',
    account: 'Primary Account',
    note: '',
  }
}

function TransactionFormModal({ initialData, categories, onClose, onSubmit }) {
  const [formState, setFormState] = useState(() => getDefaultFormState(initialData, categories))
  const [error, setError] = useState('')

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onClose])

  const currentCategoryOptions = formState.type === 'income' ? categories.income : categories.expense

  const handleChange = (event) => {
    const { name, value } = event.target

    if (name === 'type') {
      const nextCategoryOptions = value === 'income' ? categories.income : categories.expense
      const nextCategory = nextCategoryOptions.includes(formState.category)
        ? formState.category
        : nextCategoryOptions[0]

      setFormState((current) => ({
        ...current,
        type: value,
        category: nextCategory,
      }))
      return
    }

    setFormState((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!formState.merchant.trim() || !formState.date || !formState.category || !formState.account.trim()) {
      setError('Please fill in all required fields before saving.')
      return
    }

    if (Number(formState.amount) <= 0) {
      setError('Amount must be greater than zero.')
      return
    }

    setError('')
    onSubmit(formState)
  }

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <div className="modal-card panel" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{initialData ? 'Edit transaction' : 'Add transaction'}</h2>
            <p>Changes are stored locally in the browser to make the demo feel interactive.</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close modal">
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-grid">
            <div className="modal-field">
              <label htmlFor="merchant">Merchant</label>
              <input id="merchant" name="merchant" value={formState.merchant} onChange={handleChange} />
            </div>

            <div className="modal-field">
              <label htmlFor="date">Date</label>
              <input id="date" name="date" type="date" value={formState.date} onChange={handleChange} />
            </div>

            <div className="modal-field">
              <label htmlFor="amount">Amount</label>
              <input id="amount" name="amount" type="number" min="1" step="0.01" value={formState.amount} onChange={handleChange} />
            </div>

            <div className="modal-field">
              <label htmlFor="type">Type</label>
              <select id="type" name="type" value={formState.type} onChange={handleChange}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>

            <div className="modal-field">
              <label htmlFor="category">Category</label>
              <select id="category" name="category" value={formState.category} onChange={handleChange}>
                {currentCategoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-field">
              <label htmlFor="account">Account</label>
              <input id="account" name="account" value={formState.account} onChange={handleChange} />
            </div>

            <div className="modal-field modal-field-full">
              <label htmlFor="note">Note</label>
              <textarea id="note" name="note" value={formState.note} onChange={handleChange} placeholder="Optional context for the transaction" />
            </div>
          </div>

          {error ? <div className="form-error">{error}</div> : null}

          <div className="modal-actions">
            <button type="button" className="button button-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="button button-primary">
              {initialData ? 'Save changes' : 'Create transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TransactionFormModal
