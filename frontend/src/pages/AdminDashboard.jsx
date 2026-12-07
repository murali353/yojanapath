import React, { useState, useEffect } from 'react'
import { Shield, BookOpen, CheckCircle, Clock, Users, Sparkles, PlusCircle, List, ArrowRight } from 'lucide-react'

export default function AdminDashboard({ setActiveTab, onOpenAddModal }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('auth_token')
      const res = await fetch('/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setStats(data)
      }
    } catch (err) {
      console.error('Failed to fetch admin stats:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:py-8 space-y-6 sm:space-y-8 px-4 sm:px-6">
      {/* Header */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Shield className="w-4 h-4" /> Secure Admin Control Center
          </div>
          <h1 className="text-3xl font-extrabold text-white">Platform Governance & Database Rules</h1>
          <p className="text-xs text-slate-400 mt-1">
            Monitor real-time student engagement, manage official scholarship rules, and maintain database integrity.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenAddModal}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-emerald-600 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-105 transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4.5 h-4.5" />
            Add New Scholarship Rule
          </button>
          <button
            onClick={() => setActiveTab('manage-scholarships')}
            className="px-5 py-3 rounded-2xl glass-panel border border-slate-700 text-slate-200 font-semibold text-xs hover:bg-slate-800 transition-all flex items-center gap-2"
          >
            <List className="w-4.5 h-4.5 text-indigo-400" />
            Manage Directory
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading analytics metrics...
        </div>
      ) : stats ? (
        <div className="space-y-8">
          
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            
            <div className="glass-card p-6 rounded-3xl border border-indigo-500/20 space-y-2">
              <div className="flex items-center justify-between text-indigo-400">
                <BookOpen className="w-5 h-5" />
                <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">Total</span>
              </div>
              <div className="text-3xl font-extrabold text-white">{stats.total_scholarships}</div>
              <div className="text-xs text-slate-400">Database Records</div>
            </div>

            <div className="glass-card p-6 rounded-3xl border border-emerald-500/20 space-y-2">
              <div className="flex items-center justify-between text-emerald-400">
                <CheckCircle className="w-5 h-5" />
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">Active</span>
              </div>
              <div className="text-3xl font-extrabold text-white">{stats.active_scholarships}</div>
              <div className="text-xs text-slate-400">Live Applications</div>
            </div>

            <div className="glass-card p-6 rounded-3xl border border-rose-500/20 space-y-2">
              <div className="flex items-center justify-between text-rose-400">
                <Clock className="w-5 h-5" />
                <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">Inactive</span>
              </div>
              <div className="text-3xl font-extrabold text-white">{stats.expired_scholarships}</div>
              <div className="text-xs text-slate-400">Paused / Closed</div>
            </div>

            <div className="glass-card p-6 rounded-3xl border border-purple-500/20 space-y-2">
              <div className="flex items-center justify-between text-purple-400">
                <Users className="w-5 h-5" />
                <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">Users</span>
              </div>
              <div className="text-3xl font-extrabold text-white">{stats.total_students}</div>
              <div className="text-xs text-slate-400">Registered Students</div>
            </div>

            <div className="glass-card p-6 rounded-3xl border border-teal-500/20 space-y-2">
              <div className="flex items-center justify-between text-teal-400">
                <Sparkles className="w-5 h-5" />
                <span className="text-[10px] font-bold uppercase tracking-wider bg-teal-500/10 px-2 py-0.5 rounded-full border border-teal-500/20">Checks</span>
              </div>
              <div className="text-3xl font-extrabold text-white">{stats.total_eligibility_checks}</div>
              <div className="text-xs text-slate-400">Rules Evaluated</div>
            </div>

          </div>

          {/* Quick Management Quick Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-indigo-400" /> Add New Scholarship Record
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Add government schemes, bank financial assistance, CSR grants, NGO scholarships, or university tuition waivers with exact criteria parameters.
              </p>
              <button
                onClick={onOpenAddModal}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors flex items-center gap-2"
              >
                Launch Add Form
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <List className="w-5 h-5 text-emerald-400" /> Manage Existing Directory
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Edit eligibility thresholds (income limits, academic percentage floors, state restrictions), toggle active/inactive status, or update application deadline dates.
              </p>
              <button
                onClick={() => setActiveTab('manage-scholarships')}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors flex items-center gap-2"
              >
                Open Management Table
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      ) : null}
    </div>
  )
}
