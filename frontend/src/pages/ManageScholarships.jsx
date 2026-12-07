import React, { useState, useEffect } from 'react'
import { Edit3, Trash2, Power, PlusCircle, Search, ExternalLink, Shield, CheckCircle, XCircle } from 'lucide-react'

export default function ManageScholarships({ onOpenAddModal, onOpenEditModal }) {
  const [scholarships, setScholarships] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterQuery, setFilterQuery] = useState('')

  useEffect(() => {
    fetchScholarships()
  }, [])

  const fetchScholarships = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/scholarships?status=all')
      if (res.ok) {
        const data = await res.json()
        setScholarships(data)
      }
    } catch (err) {
      console.error('Failed to fetch scholarships:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active'
    try {
      const token = localStorage.getItem('auth_token')
      const res = await fetch(`/api/admin/scholarships/${id}/status?status=${newStatus}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const updated = await res.json()
        setScholarships(prev => prev.map(s => s.id === id ? updated : s))
      }
    } catch (err) {
      console.error('Failed to toggle status:', err)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this scholarship record?')) return
    try {
      const token = localStorage.getItem('auth_token')
      const res = await fetch(`/api/admin/scholarships/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        setScholarships(prev => prev.filter(s => s.id !== id))
      }
    } catch (err) {
      console.error('Failed to delete scholarship:', err)
    }
  }

  const filteredScholarships = scholarships.filter(s =>
    s.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
    s.provider.toLowerCase().includes(filterQuery.toLowerCase()) ||
    s.provider_type.toLowerCase().includes(filterQuery.toLowerCase())
  )

  return (
    <div className="max-w-7xl mx-auto py-6 sm:py-8 space-y-6 sm:space-y-8 px-4 sm:px-6">
      {/* Header */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Shield className="w-4 h-4" /> Admin Data Governance
          </div>
          <h1 className="text-3xl font-extrabold text-white">Manage Scholarships Directory</h1>
          <p className="text-xs text-slate-400 mt-1">
            Add, update, activate/deactivate, or delete scholarship rules and official provider links.
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-emerald-600 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-105 transition-all flex items-center gap-2"
        >
          <PlusCircle className="w-4.5 h-4.5" />
          Add Scholarship Record
        </button>
      </div>

      {/* Filter Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Search by scholarship name or provider..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div className="text-xs text-slate-400">
          Showing <strong>{filteredScholarships.length}</strong> of {scholarships.length}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="py-20 text-center text-slate-400">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading management table...
        </div>
      ) : (
        <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/90 text-slate-400 uppercase tracking-wider font-bold text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-4">Status</th>
                  <th className="p-4">Scholarship Name</th>
                  <th className="p-4">Provider / Type</th>
                  <th className="p-4">Income Ceiling</th>
                  <th className="p-4">Min Marks</th>
                  <th className="p-4">Deadline</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredScholarships.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                    
                    <td className="p-4">
                      <button
                        onClick={() => handleToggleStatus(s.id, s.status)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 border transition-colors ${
                          s.status === 'active'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
                        }`}
                        title="Click to toggle status"
                      >
                        <Power className="w-3 h-3" />
                        {s.status === 'active' ? 'ACTIVE' : 'INACTIVE'}
                      </button>
                    </td>

                    <td className="p-4 font-bold text-white max-w-xs">
                      <div className="truncate">{s.name}</div>
                      <div className="text-[10px] font-normal text-slate-400 truncate">{s.category} • {s.state}</div>
                    </td>

                    <td className="p-4">
                      <div className="text-slate-200 font-medium truncate max-w-xs">{s.provider}</div>
                      <div className="text-[10px] text-indigo-400">{s.provider_type}</div>
                    </td>

                    <td className="p-4 font-medium text-slate-200">
                      {s.maximum_income > 0 ? `₹${s.maximum_income.toLocaleString('en-IN')}` : 'No Limit'}
                    </td>

                    <td className="p-4 font-medium text-slate-200">
                      {s.minimum_marks > 0 ? `${s.minimum_marks}%` : 'Passing'}
                    </td>

                    <td className="p-4 font-medium text-rose-400">
                      {s.application_deadline}
                    </td>

                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => onOpenEditModal(s)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-indigo-900/40 border border-slate-700 hover:border-indigo-500 text-slate-300 hover:text-indigo-300 transition-colors"
                        title="Edit Scholarship"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(s.id)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/40 border border-slate-700 hover:border-rose-500 text-slate-300 hover:text-rose-300 transition-colors"
                        title="Delete Scholarship"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
