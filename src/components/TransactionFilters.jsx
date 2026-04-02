function TransactionFilters({
  filters,
  sort,
  monthOptions,
  categoryOptions,
  activeFilterCount,
  isSearchPending,
  onFilterChange,
  onSortKeyChange,
  onToggleDirection,
  onReset,
}) {
  return (
    <div>
      <div className="filters-grid">
        <div className="control-group">
          <label htmlFor="search-transactions">Search</label>
          <input
            id="search-transactions"
            type="search"
            placeholder="Search merchant, category, account, note"
            value={filters.search}
            onChange={(event) => onFilterChange('search', event.target.value)}
          />
        </div>

        <div className="control-group">
          <label htmlFor="filter-type">Type</label>
          <select id="filter-type" value={filters.type} onChange={(event) => onFilterChange('type', event.target.value)}>
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="filter-category">Category</label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(event) => onFilterChange('category', event.target.value)}
          >
            <option value="all">All categories</option>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="filter-month">Month</label>
          <select id="filter-month" value={filters.month} onChange={(event) => onFilterChange('month', event.target.value)}>
            <option value="all">All months</option>
            {monthOptions.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="sort-key">Sort by</label>
          <select id="sort-key" value={sort.key} onChange={(event) => onSortKeyChange(event.target.value)}>
            <option value="date">Date</option>
            <option value="amount">Amount</option>
            <option value="merchant">Merchant</option>
            <option value="category">Category</option>
          </select>
        </div>

        <button type="button" className="icon-button" onClick={onToggleDirection} aria-label="Toggle sort direction">
          {sort.direction === 'asc' ? 'Asc' : 'Desc'}
        </button>

        <button type="button" className="button button-secondary" onClick={onReset}>
          Reset {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
        </button>
      </div>

      <p className="search-status">
        {isSearchPending ? 'Updating results...' : 'Filters update instantly with mock frontend state.'}
      </p>
    </div>
  )
}

export default TransactionFilters
