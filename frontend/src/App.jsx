import { useState, useEffect, useCallback } from 'react'
import './index.css'

// ─── Constants ────────────────────────────────────────────────────────────────
const API_BASE = ''  // proxied by Vite dev server

// ─── Utility ─────────────────────────────────────────────────────────────────
function authHeaders() {
  const token = localStorage.getItem('token')
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

async function apiFetch(path, options = {}) {
  const res = await fetch(API_BASE + path, options)
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Request failed')
  return json.data
}

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })
function fmt(value) { return inr.format(Math.abs(value)) }
function fmtSigned(value, isIncome) { return (isIncome ? '+' : '−') + inr.format(Math.abs(value)) }

// ─── Components ───────────────────────────────────────────────────────────────

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      localStorage.setItem('token', data.token)
      localStorage.setItem('role', data.role)
      onLogin(data.role)
    } catch (err) {
      setError('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">

        {/* Branding */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-7 h-7 rounded-md bg-gray-900 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-lg font-semibold text-gray-900 tracking-tight">Finarch</span>
              <span className="text-xs text-gray-500">Financial Dashboard</span>
            </div>
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight leading-snug">Sign in to your account</h1>
          <p className="text-sm text-gray-400 mt-1.5">Enter your email to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Email address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm bg-white text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-colors"
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl text-center font-medium border border-red-100">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gray-900 text-white py-2.5 px-4 rounded-xl text-sm font-medium hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {loading ? 'Signing in…' : 'Continue'}
          </button>
        </form>

        <div className="mt-8 border border-gray-100 rounded-xl p-4 space-y-1.5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Demo accounts</p>
          {['admin@example.com', 'analyst@example.com', 'viewer@example.com'].map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setEmail(e)}
              className="block w-full text-left text-xs text-gray-500 hover:text-gray-900 py-0.5 transition-colors"
            >
              {e}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function Header({ role, onLogout }) {
  const roleColor = role === 'admin'
    ? 'bg-violet-50 text-violet-700 border border-violet-100'
    : role === 'analyst'
      ? 'bg-blue-50 text-blue-700 border border-blue-100'
      : 'bg-gray-100 text-gray-600 border border-gray-200'

  return (
    <header className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gray-900 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-lg font-semibold text-gray-900 tracking-tight">Finarch</span>
              <span className="text-xs text-gray-500">Financial Dashboard</span>
            </div>
          </div>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${roleColor}`}>{role}</span>
        </div>
        <button
          onClick={onLogout}
          className="text-sm text-gray-500 hover:text-gray-900 transition-colors font-medium"
        >
          Logout
        </button>
      </div>
    </header>
  )
}

function SummaryStrip({ summary }) {
  const netPositive = summary.netBalance >= 0

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
      <div className="grid grid-cols-3 divide-x divide-gray-100">
        {/* Income */}
        <div className="px-7 py-6">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2">Income</p>
          <p className="text-2xl font-semibold text-emerald-600 tracking-tight">{fmt(summary.totalIncome)}</p>
          <p className="text-xs text-gray-400 font-medium mt-1.5">↑ Total received</p>
        </div>

        {/* Expenses */}
        <div className="px-7 py-6">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2">Expenses</p>
          <p className="text-2xl font-semibold text-red-500 tracking-tight">{fmt(summary.totalExpense)}</p>
          <p className="text-xs text-gray-400 font-medium mt-1.5">↓ Total spent</p>
        </div>

        {/* Net Balance — neutral, prominent */}
        <div className="px-7 py-6">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2">Net Balance</p>
          <p className="text-2xl font-semibold text-gray-900 tracking-tight">{fmt(summary.netBalance)}</p>
          <p className={`text-xs font-medium mt-1.5 ${netPositive ? 'text-emerald-500' : 'text-red-400'}`}>
            {netPositive ? 'Positive cashflow' : 'Negative cashflow'}
          </p>
        </div>
      </div>
    </div>
  )
}

function SummaryStripSkeleton() {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
      <div className="grid grid-cols-3 divide-x divide-gray-100">
        {[0, 1, 2].map((i) => (
          <div key={i} className="px-7 py-6 animate-pulse">
            <div className="h-2.5 bg-gray-100 rounded w-1/2 mb-4"></div>
            <div className="h-7 bg-gray-100 rounded w-2/3 mb-3"></div>
            <div className="h-2.5 bg-gray-100 rounded w-1/3"></div>
          </div>
        ))}
      </div>
    </div>
  )
}

function AddTransactionModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ amount: '', type: 'income', category: '', date: '', notes: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await apiFetch('/transactions', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      })
      onSuccess()
    } catch (err) {
      setError('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  function set(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  }

  const inputCls = 'w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 bg-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-colors'
  const labelCls = 'block text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5'

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-2xl shadow-gray-200 w-full max-w-md border border-gray-100">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-gray-900">New Transaction</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors text-lg leading-none"
          >
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Type</label>
              <select value={form.type} onChange={set('type')} className={inputCls}>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Amount</label>
              <input type="number" required min="0.01" step="0.01" value={form.amount} onChange={set('amount')} placeholder="0.00" className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <input type="text" required value={form.category} onChange={set('category')} placeholder="e.g. Salary, Rent…" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Date</label>
            <input type="date" required value={form.date} onChange={set('date')} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Notes <span className="normal-case text-gray-300 font-normal">(optional)</span></label>
            <input type="text" value={form.notes} onChange={set('notes')} placeholder="Add a note…" className={inputCls} />
          </div>

          {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl text-center font-medium border border-red-100">{error}</div>}

          <div className="flex gap-2.5 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm hover:bg-gray-50 transition-colors font-medium">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 bg-gray-900 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-gray-800 disabled:opacity-40 transition-all">
              {loading ? 'Adding…' : 'Add transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function TransactionRow({ tx }) {
  const isIncome = tx.type === 'income'
  return (
    <tr className="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer group">
      <td className="py-4 px-6 text-sm text-gray-500 tabular-nums">{tx.date}</td>
      <td className="py-4 px-6">
        <span className={`inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full ${isIncome
          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
          : 'bg-red-50 text-red-600 border border-red-100'
          }`}>
          {tx.type}
        </span>
      </td>
      <td className="py-4 px-6 text-sm font-medium text-gray-800">{tx.category}</td>
      <td className="py-4 px-6 text-sm text-gray-500">{tx.notes || '—'}</td>
      <td className={`py-4 px-6 text-sm font-medium text-right tabular-nums ${isIncome ? 'text-emerald-600' : 'text-red-500'}`}>
        {fmtSigned(tx.amount, isIncome)}
      </td>
    </tr>
  )
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({ role, onLogout }) {
  const [summary, setSummary] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState(null)

  const isAdmin = role === 'admin'
  const isAnalyst = role === 'analyst' || role === 'admin'

  const fetchTransactions = useCallback(async (type, currentPage) => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({ page: currentPage, limit: 10 })
      if (type && type !== 'all') params.set('type', type)
      const res = await fetch(`/transactions?${params}`, { headers: authHeaders() })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Something went wrong')
      setTransactions(json.data)
      setPagination(json.pagination)
    } catch (err) {
      setError('Something went wrong')
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchSummary = useCallback(async () => {
    if (!isAnalyst) return
    try {
      const data = await apiFetch('/dashboard/summary', { headers: authHeaders() })
      setSummary(data)
    } catch {
      // Viewer role cannot access summary — silently skip
    }
  }, [isAnalyst])

  useEffect(() => { fetchSummary() }, [fetchSummary])
  useEffect(() => { fetchTransactions(filter, page) }, [filter, page, fetchTransactions])

  function handleFilterChange(e) {
    setFilter(e.target.value)
    setPage(1)
  }

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    window.location.reload()
  }

  function handleTransactionAdded() {
    setShowModal(false)
    fetchTransactions(filter, page)
    fetchSummary()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header role={role} onLogout={handleLogout} />

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-10">

        {/* Summary Section */}
        {isAnalyst && (
          <section>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-4">Overview</p>
            {summary ? <SummaryStrip summary={summary} /> : <SummaryStripSkeleton />}
          </section>
        )}

        {isAnalyst && <div className="border-t border-gray-100 my-6"></div>}

        {/* Transactions Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-widest">Transactions</p>
            <div className="flex items-center gap-2.5">
              <select
                value={filter}
                onChange={handleFilterChange}
                className="text-xs border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-colors"
              >
                <option value="all">All types</option>
                <option value="income">Income</option>
                <option value="expense">Expenses</option>
              </select>
              {isAdmin && (
                <button
                  onClick={() => setShowModal(true)}
                  className="flex items-center gap-1.5 text-xs bg-gray-900 text-white px-3.5 py-2 rounded-lg hover:bg-gray-800 transition-all font-medium"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                  </svg>
                  Add transaction
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl mb-4 text-center font-medium border border-red-100">
              {error}
            </div>
          )}

          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
            {loading ? (
              <div className="text-center py-16">
                <p className="text-sm font-medium text-gray-500">Loading dashboard...</p>
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-sm font-medium text-gray-500">No transactions yet</p>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-4 px-6 text-xs font-medium text-gray-400 uppercase tracking-wide">Date</th>
                    <th className="text-left py-4 px-6 text-xs font-medium text-gray-400 uppercase tracking-wide">Type</th>
                    <th className="text-left py-4 px-6 text-xs font-medium text-gray-400 uppercase tracking-wide">Category</th>
                    <th className="text-left py-4 px-6 text-xs font-medium text-gray-400 uppercase tracking-wide">Notes</th>
                    <th className="text-right py-4 px-6 text-xs font-medium text-gray-400 uppercase tracking-wide">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => <TransactionRow key={tx.id} tx={tx} />)}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-xs text-gray-400">
                Page {pagination.page} of {pagination.totalPages} · {pagination.total} transactions
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={pagination.page <= 1}
                  className="text-xs px-3.5 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-gray-600 font-medium"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={!pagination.hasNext}
                  className="text-xs px-3.5 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-gray-600 font-medium"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {showModal && (
        <AddTransactionModal
          onClose={() => setShowModal(false)}
          onSuccess={handleTransactionAdded}
        />
      )}
    </div>
  )
}

// ─── App Root ─────────────────────────────────────────────────────────────────
export default function App() {
  const [role, setRole] = useState(() => localStorage.getItem('role'))
  const [authed, setAuthed] = useState(() => !!localStorage.getItem('token'))

  function handleLogin(r) {
    setRole(r)
    setAuthed(true)
  }

  function handleLogout() {
    setRole(null)
    setAuthed(false)
  }

  if (!authed) return <LoginScreen onLogin={handleLogin} />
  return <Dashboard role={role} onLogout={handleLogout} />
}
