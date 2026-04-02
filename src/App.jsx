import { startTransition, useDeferredValue, useEffect, useReducer } from 'react'
import './App.css'
import Header from './components/Header'
import InsightsPanel from './components/InsightsPanel'
import SpendingBreakdown from './components/SpendingBreakdown'
import SummaryCard from './components/SummaryCard'
import TransactionFilters from './components/TransactionFilters'
import TransactionFormModal from './components/TransactionFormModal'
import TransactionsList from './components/TransactionsList'
import TrendChart from './components/TrendChart'
import { categoryGroups, initialTransactions } from './data/mockData'
import {
  buildTransactionPayload,
  countActiveFilters,
  defaultFilters,
  defaultSort,
  filterTransactions,
  getCategoryOptions,
  getInsightCards,
  getMonthOptions,
  getOverviewStats,
  getSpendingBreakdownData,
  getTransactionSummary,
  getTrendSeries,
  sortTransactions,
} from './utils/finance'

const STORAGE_KEY = 'zoryan-finance-dashboard-state'

function getInitialState() {
  if (typeof window === 'undefined') {
    return {
      role: 'viewer',
      transactions: initialTransactions,
      filters: defaultFilters,
      sort: defaultSort,
      isFormOpen: false,
      editingTransaction: null,
    }
  }

  try {
    const storedState = window.localStorage.getItem(STORAGE_KEY)

    if (!storedState) {
      throw new Error('No stored state')
    }

    const parsedState = JSON.parse(storedState)
    const safeTransactions = Array.isArray(parsedState.transactions) && parsedState.transactions.length
      ? parsedState.transactions
      : initialTransactions

    return {
      role: parsedState.role === 'admin' ? 'admin' : 'viewer',
      transactions: safeTransactions,
      filters: defaultFilters,
      sort: defaultSort,
      isFormOpen: false,
      editingTransaction: null,
    }
  } catch {
    return {
      role: 'viewer',
      transactions: initialTransactions,
      filters: defaultFilters,
      sort: defaultSort,
      isFormOpen: false,
      editingTransaction: null,
    }
  }
}

function dashboardReducer(state, action) {
  switch (action.type) {
    case 'setRole':
      return {
        ...state,
        role: action.role,
      }

    case 'setFilter':
      return {
        ...state,
        filters: {
          ...state.filters,
          [action.key]: action.value,
        },
      }

    case 'setSortKey':
      return {
        ...state,
        sort: {
          ...state.sort,
          key: action.key,
        },
      }

    case 'toggleSortDirection':
      return {
        ...state,
        sort: {
          ...state.sort,
          direction: state.sort.direction === 'asc' ? 'desc' : 'asc',
        },
      }

    case 'resetControls':
      return {
        ...state,
        filters: defaultFilters,
        sort: defaultSort,
      }

    case 'openCreate':
      return {
        ...state,
        isFormOpen: true,
        editingTransaction: null,
      }

    case 'openEdit':
      return {
        ...state,
        isFormOpen: true,
        editingTransaction: action.transaction,
      }

    case 'closeForm':
      return {
        ...state,
        isFormOpen: false,
        editingTransaction: null,
      }

    case 'saveTransaction': {
      const exists = state.transactions.some((transaction) => transaction.id === action.transaction.id)
      const nextTransactions = exists
        ? state.transactions.map((transaction) =>
            transaction.id === action.transaction.id ? action.transaction : transaction,
          )
        : [action.transaction, ...state.transactions]

      return {
        ...state,
        transactions: nextTransactions,
        isFormOpen: false,
        editingTransaction: null,
      }
    }

    default:
      return state
  }
}

function App() {
  const [state, dispatch] = useReducer(dashboardReducer, undefined, getInitialState)
  const deferredSearch = useDeferredValue(state.filters.search)

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        role: state.role,
        transactions: state.transactions,
      }),
    )
  }, [state.role, state.transactions])

  const activeFilters = {
    ...state.filters,
    search: deferredSearch,
  }

  const visibleTransactions = sortTransactions(
    filterTransactions(state.transactions, activeFilters),
    state.sort,
  )

  const overview = getOverviewStats(state.transactions)
  const trendSeries = getTrendSeries(state.transactions)
  const breakdown = getSpendingBreakdownData(state.transactions)
  const insights = getInsightCards(state.transactions)
  const monthOptions = getMonthOptions(state.transactions)
  const categoryOptions = getCategoryOptions(state.transactions)
  const visibleSummary = getTransactionSummary(visibleTransactions)
  const activeFilterCount = countActiveFilters(state.filters)
  const isSearchPending = state.filters.search !== deferredSearch

  const summaryCards = [
    {
      title: 'Total Balance',
      value: overview.balance,
      note: `Across ${trendSeries.length || 0} tracked months`,
      tone: 'balance',
    },
    {
      title: `${overview.currentMonthLabel} Income`,
      value: overview.monthIncome,
      note: overview.monthIncomeNote,
      tone: 'income',
    },
    {
      title: `${overview.currentMonthLabel} Expenses`,
      value: overview.monthExpenses,
      note: overview.monthExpenseNote,
      tone: 'expense',
    },
    {
      title: 'Savings Rate',
      value: `${overview.savingsRate}%`,
      note: overview.savingsNote,
      tone: 'neutral',
      isCompact: true,
    },
  ]

  const handleFilterChange = (key, value) => {
    if (key === 'search') {
      startTransition(() => {
        dispatch({ type: 'setFilter', key, value })
      })
      return
    }

    dispatch({ type: 'setFilter', key, value })
  }

  const handleSubmitTransaction = (values) => {
    const payload = buildTransactionPayload(values, state.editingTransaction?.id)
    dispatch({ type: 'saveTransaction', transaction: payload })
  }

  return (
    <div className="app-shell">
      <div className="background-orb background-orb-left" aria-hidden="true" />
      <div className="background-orb background-orb-right" aria-hidden="true" />

      <Header
        role={state.role}
        onRoleChange={(role) => dispatch({ type: 'setRole', role })}
        onAddTransaction={() => dispatch({ type: 'openCreate' })}
        latestDateLabel={overview.latestUpdateLabel}
      />

      <main className="dashboard-layout">
        <section className="summary-grid" aria-label="Financial summary">
          {summaryCards.map((card) => (
            <SummaryCard key={card.title} {...card} />
          ))}
        </section>

        <section className="analytics-grid">
          <article className="panel">
            <div className="section-heading">
              <div>
                <p className="section-kicker">Trend</p>
                <h2>Balance over time</h2>
              </div>
              <span className="section-caption">Closing balance by month</span>
            </div>
            <TrendChart series={trendSeries} />
          </article>

          <article className="panel">
            <div className="section-heading">
              <div>
                <p className="section-kicker">Breakdown</p>
                <h2>Where the money goes</h2>
              </div>
              <span className="section-caption">Trailing 90-day expenses</span>
            </div>
            <SpendingBreakdown breakdown={breakdown} />
          </article>
        </section>

        <section className="panel insights-section">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Insights</p>
              <h2>Quick observations</h2>
            </div>
            <span className="section-caption">Simple takeaways from the mock data</span>
          </div>
          <InsightsPanel insights={insights} />
        </section>

        <section className="panel transactions-section">
          <div className="section-heading section-heading-wrap">
            <div>
              <p className="section-kicker">Transactions</p>
              <h2>Activity ledger</h2>
              <p className="section-copy">
                Search, sort, and filter the transactions list. Admin mode unlocks add and edit actions.
              </p>
            </div>
            <div className="section-meta">
              <span>{visibleTransactions.length} visible</span>
              <span>{visibleSummary.typeSummary}</span>
              <span>{visibleSummary.categorySummary}</span>
            </div>
          </div>

          <TransactionFilters
            filters={state.filters}
            sort={state.sort}
            monthOptions={monthOptions}
            categoryOptions={categoryOptions}
            activeFilterCount={activeFilterCount}
            isSearchPending={isSearchPending}
            onFilterChange={handleFilterChange}
            onSortKeyChange={(key) => dispatch({ type: 'setSortKey', key })}
            onToggleDirection={() => dispatch({ type: 'toggleSortDirection' })}
            onReset={() => dispatch({ type: 'resetControls' })}
          />

          <TransactionsList
            transactions={visibleTransactions}
            role={state.role}
            hasFilters={activeFilterCount > 0 || state.filters.search.trim().length > 0}
            onEdit={(transaction) => dispatch({ type: 'openEdit', transaction })}
            onReset={() => dispatch({ type: 'resetControls' })}
          />
        </section>
      </main>

      {state.isFormOpen ? (
        <TransactionFormModal
          key={state.editingTransaction?.id ?? 'create'}
          initialData={state.editingTransaction}
          categories={categoryGroups}
          onClose={() => dispatch({ type: 'closeForm' })}
          onSubmit={handleSubmitTransaction}
        />
      ) : null}
    </div>
  )
}

export default App
