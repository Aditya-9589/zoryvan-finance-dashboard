import { openingBalance } from '../data/mockData'

export const defaultFilters = {
  search: '',
  type: 'all',
  category: 'all',
  month: 'all',
}

export const defaultSort = {
  key: 'date',
  direction: 'desc',
}

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

const monthFormatter = new Intl.DateTimeFormat('en-IN', {
  month: 'short',
  year: 'numeric',
})

function getMonthKey(dateString) {
  const date = new Date(dateString)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function getMonthDate(monthKey) {
  const [year, month] = monthKey.split('-').map(Number)
  return new Date(year, month - 1, 1)
}

function shiftMonth(monthKey, offset) {
  const date = getMonthDate(monthKey)
  date.setMonth(date.getMonth() + offset)
  return getMonthKey(date)
}

function sumTransactions(transactions, type = 'all') {
  return transactions.reduce((total, transaction) => {
    if (type !== 'all' && transaction.type !== type) {
      return total
    }

    return total + Number(transaction.amount)
  }, 0)
}

function getSignedAmount(transaction) {
  return transaction.type === 'income'
    ? Number(transaction.amount)
    : Number(transaction.amount) * -1
}

export function formatCurrency(value) {
  return currencyFormatter.format(Number(value) || 0)
}

export function formatTransactionAmount(transaction) {
  const prefix = transaction.type === 'income' ? '+' : '-'
  return `${prefix}${formatCurrency(transaction.amount)}`
}

export function formatDate(value) {
  return dateFormatter.format(new Date(value))
}

export function getCategoryOptions(transactions) {
  return [...new Set(transactions.map((transaction) => transaction.category))].sort()
}

export function getMonthOptions(transactions) {
  return [...new Set(transactions.map((transaction) => getMonthKey(transaction.date)))]
    .sort((left, right) => right.localeCompare(left))
    .map((month) => ({
      value: month,
      label: monthFormatter.format(getMonthDate(month)),
    }))
}

export function filterTransactions(transactions, filters) {
  const searchTerm = filters.search.trim().toLowerCase()

  return transactions.filter((transaction) => {
    const matchesSearch = !searchTerm
      || [transaction.merchant, transaction.category, transaction.account, transaction.note]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(searchTerm))

    const matchesType = filters.type === 'all' || transaction.type === filters.type
    const matchesCategory = filters.category === 'all' || transaction.category === filters.category
    const matchesMonth = filters.month === 'all' || getMonthKey(transaction.date) === filters.month

    return matchesSearch && matchesType && matchesCategory && matchesMonth
  })
}

export function sortTransactions(transactions, sort) {
  const orderedTransactions = [...transactions]

  orderedTransactions.sort((left, right) => {
    let comparison = 0

    if (sort.key === 'date') {
      comparison = new Date(left.date) - new Date(right.date)
    } else if (sort.key === 'amount') {
      comparison = Number(left.amount) - Number(right.amount)
    } else if (sort.key === 'merchant') {
      comparison = left.merchant.localeCompare(right.merchant)
    } else if (sort.key === 'category') {
      comparison = left.category.localeCompare(right.category)
    }

    return sort.direction === 'asc' ? comparison : comparison * -1
  })

  return orderedTransactions
}

export function getOverviewStats(transactions) {
  if (!transactions.length) {
    return {
      balance: openingBalance,
      monthIncome: 0,
      monthExpenses: 0,
      savingsRate: 0,
      currentMonthLabel: 'Current',
      latestUpdateLabel: 'No transactions yet',
      monthIncomeNote: 'No income recorded',
      monthExpenseNote: 'No expense recorded',
      savingsNote: 'Add transactions to generate insight',
    }
  }

  const latestTransaction = [...transactions].sort((left, right) => new Date(right.date) - new Date(left.date))[0]
  const currentMonthKey = getMonthKey(latestTransaction.date)
  const previousMonthKey = shiftMonth(currentMonthKey, -1)
  const currentMonthTransactions = transactions.filter(
    (transaction) => getMonthKey(transaction.date) === currentMonthKey,
  )
  const previousMonthTransactions = transactions.filter(
    (transaction) => getMonthKey(transaction.date) === previousMonthKey,
  )

  const monthIncome = sumTransactions(currentMonthTransactions, 'income')
  const monthExpenses = sumTransactions(currentMonthTransactions, 'expense')
  const previousMonthExpenses = sumTransactions(previousMonthTransactions, 'expense')
  const currentBalance = openingBalance + transactions.reduce((total, transaction) => total + getSignedAmount(transaction), 0)
  const savingsRate = monthIncome ? Math.max(0, Math.round(((monthIncome - monthExpenses) / monthIncome) * 100)) : 0

  let monthExpenseNote = 'No change data yet'

  if (previousMonthExpenses > 0) {
    const difference = ((monthExpenses - previousMonthExpenses) / previousMonthExpenses) * 100
    const direction = difference > 0 ? 'up' : 'down'
    monthExpenseNote = `${Math.abs(Math.round(difference))}% ${direction} from last month`
  }

  return {
    balance: currentBalance,
    monthIncome,
    monthExpenses,
    savingsRate,
    currentMonthLabel: monthFormatter.format(getMonthDate(currentMonthKey)),
    latestUpdateLabel: `Updated ${formatDate(latestTransaction.date)}`,
    monthIncomeNote: monthIncome ? 'Most recent income cycle' : 'No income recorded',
    monthExpenseNote,
    savingsNote: monthIncome ? `${savingsRate}% of income left after expenses` : 'No income recorded yet',
  }
}

export function getTrendSeries(transactions) {
  if (!transactions.length) {
    return []
  }

  const monthlyTotals = transactions.reduce((collection, transaction) => {
    const monthKey = getMonthKey(transaction.date)
    const existingMonth = collection.get(monthKey) || { income: 0, expenses: 0 }

    if (transaction.type === 'income') {
      existingMonth.income += Number(transaction.amount)
    } else {
      existingMonth.expenses += Number(transaction.amount)
    }

    collection.set(monthKey, existingMonth)
    return collection
  }, new Map())

  const sortedMonths = [...monthlyTotals.keys()].sort((left, right) => left.localeCompare(right))
  let runningBalance = openingBalance

  return sortedMonths.map((monthKey) => {
    const monthTotal = monthlyTotals.get(monthKey)
    runningBalance += monthTotal.income - monthTotal.expenses

    return {
      key: monthKey,
      label: monthFormatter.format(getMonthDate(monthKey)),
      balance: runningBalance,
    }
  })
}

export function getSpendingBreakdownData(transactions) {
  if (!transactions.length) {
    return []
  }

  const latestTransactionDate = [...transactions].sort(
    (left, right) => new Date(right.date) - new Date(left.date),
  )[0].date
  const cutoff = new Date(latestTransactionDate)
  cutoff.setDate(cutoff.getDate() - 90)

  const groupedExpenses = transactions
    .filter((transaction) => transaction.type === 'expense' && new Date(transaction.date) >= cutoff)
    .reduce((collection, transaction) => {
      const currentTotal = collection.get(transaction.category) || 0
      collection.set(transaction.category, currentTotal + Number(transaction.amount))
      return collection
    }, new Map())

  const colors = ['#0f766e', '#f59e0b', '#ef4444', '#2563eb', '#7c3aed', '#0891b2']
  const entries = [...groupedExpenses.entries()]
    .sort((left, right) => right[1] - left[1])
    .map(([category, amount], index) => ({
      category,
      amount,
      color: colors[index % colors.length],
    }))

  const total = entries.reduce((sum, entry) => sum + entry.amount, 0)

  return entries.map((entry) => ({
    ...entry,
    share: total ? Math.round((entry.amount / total) * 100) : 0,
    total,
  }))
}

export function getInsightCards(transactions) {
  if (!transactions.length) {
    return []
  }

  const breakdown = getSpendingBreakdownData(transactions)
  const trendSeries = getTrendSeries(transactions)
  const latestMonthKey = getMonthKey(
    [...transactions].sort((left, right) => new Date(right.date) - new Date(left.date))[0].date,
  )
  const latestFullMonth = shiftMonth(latestMonthKey, -1)
  const priorMonth = shiftMonth(latestFullMonth, -1)
  const latestFullExpense = sumTransactions(
    transactions.filter((transaction) => transaction.type === 'expense' && getMonthKey(transaction.date) === latestFullMonth),
  )
  const priorExpense = sumTransactions(
    transactions.filter((transaction) => transaction.type === 'expense' && getMonthKey(transaction.date) === priorMonth),
  )

  let comparisonValue = 'No comparison'
  let comparisonDetail = 'Need at least two months of spend data'

  if (priorExpense > 0) {
    const delta = ((latestFullExpense - priorExpense) / priorExpense) * 100
    const direction = delta > 0 ? 'higher' : 'lower'
    comparisonValue = `${Math.abs(Math.round(delta))}% ${direction}`
    comparisonDetail = `${monthFormatter.format(getMonthDate(latestFullMonth))} compared with ${monthFormatter.format(getMonthDate(priorMonth))}`
  }

  const bestMonth = [...trendSeries].sort((left, right) => right.balance - left.balance)[0]

  return [
    {
      title: 'Highest spending category',
      value: breakdown[0] ? breakdown[0].category : 'No spend yet',
      detail: breakdown[0]
        ? `${breakdown[0].share}% of the last 90-day expenses went to ${breakdown[0].category.toLowerCase()}.`
        : 'No expense data available.',
    },
    {
      title: 'Monthly comparison',
      value: comparisonValue,
      detail: comparisonDetail,
    },
    {
      title: 'Peak balance month',
      value: bestMonth ? bestMonth.label : 'No data',
      detail: bestMonth ? `Closing balance reached ${formatCurrency(bestMonth.balance)}.` : 'No balance history available.',
    },
  ]
}

export function getTransactionSummary(transactions) {
  if (!transactions.length) {
    return {
      typeSummary: 'No matching entries',
      categorySummary: 'Adjust filters to widen the result',
    }
  }

  const incomeCount = transactions.filter((transaction) => transaction.type === 'income').length
  const expenseCount = transactions.length - incomeCount
  const categories = new Set(transactions.map((transaction) => transaction.category))

  return {
    typeSummary: `${incomeCount} income / ${expenseCount} expense`,
    categorySummary: `${categories.size} categories`,
  }
}

export function countActiveFilters(filters) {
  return Object.entries(filters).reduce((total, [key, value]) => {
    if (key === 'search') {
      return value.trim() ? total + 1 : total
    }

    return value !== 'all' ? total + 1 : total
  }, 0)
}

export function buildTransactionPayload(values, existingId) {
  return {
    id: existingId ?? `txn-${Date.now()}`,
    date: values.date,
    merchant: values.merchant.trim(),
    category: values.category,
    type: values.type,
    amount: Number(values.amount),
    account: values.account.trim(),
    note: values.note.trim(),
  }
}
