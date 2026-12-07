import React, { useState, useEffect } from 'react'
import { Sparkles, CheckCircle2, XCircle, ChevronDown, ChevronUp, ExternalLink, Bookmark, Info, Calendar, DollarSign, Building2, GraduationCap, Share2, Printer, Clock } from 'lucide-react'

export default function FindScholarships({ setSelectedScholarshipId, setActiveTab, onSaveScholarship, deadlineAlerts = [] }) {
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [activeSubTab, setActiveSubTab] = useState('eligible') // 'eligible' or 'not_eligible'
  const [expandedReasons, setExpandedReasons] = useState({})
  const [error, setError] = useState('')

  useEffect(() => {
    runEligibilityCheck()
  }, [])

  const runEligibilityCheck = async () => {
    setLoading(true)
    setError('')
    try {
      const token = localStorage.getItem('auth_token')
      const res = await fetch('/api/student/check-eligibility', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to check scholarship eligibility.')
      }

      setResults(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const toggleReasonExpand = (schId) => {
    setExpandedReasons(prev => ({
      ...prev,
      [schId]: !prev[schId]
    }))
  }

  const getDeadlineBadge = (deadlineStr) => {
    if (!deadlineStr) return null
    const deadline = new Date(deadlineStr)
    if (isNaN(deadline.getTime())) return null
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const diffDays = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24))

    if (diffDays < 0) {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 text-[10px] font-medium">
          Expired
        </span>
      )
    } else if (diffDays <= 7) {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-bold animate-pulse">
          ⏳ Closing in {diffDays} {diffDays === 1 ? 'day' : 'days'}!
        </span>
      )
    } else if (diffDays <= 30) {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-semibold">
          Closing in {diffDays} days
        </span>
      )
    } else {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-semibold">
          Open ({diffDays} days left)
        </span>
      )
    }
  }

  const handleWhatsAppShare = (e, s) => {
    e.stopPropagation()
    const msg = `🎉 *I found this eligible scholarship on YojanaPath!*\n🎓 *${s.name}*\n💰 Award: ${s.benefit}\n📅 Deadline: ${s.application_deadline}\n🏛 Provider: ${s.provider}\n🔗 Apply Official: ${s.official_url}`
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank')
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:py-8 space-y-6 sm:space-y-8 px-4 sm:px-6">
      {/* Top Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Automated Database Rule Engine
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Scholarship Eligibility Results</h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Results are evaluated strictly against active database criteria. We show exact pass/fail criteria with zero match score guessing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {results && results.eligible_count > 0 && (
            <button
              onClick={handlePrint}
              className="flex-1 md:flex-initial px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-colors flex items-center justify-center gap-1.5"
              title="Print or Save as PDF"
            >
              <Printer className="w-4 h-4 text-indigo-400" />
              <span>Print / PDF</span>
            </button>
          )}

          <button
            onClick={runEligibilityCheck}
            disabled={loading}
            className="flex-1 md:flex-initial px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-xs sm:text-sm shadow-xl shadow-emerald-600/25 hover:shadow-emerald-600/40 hover:scale-105 transition-all flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Evaluating Rules...' : 'Re-Run Eligibility'}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-5 sm:p-6 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="font-bold text-amber-300 text-sm">Action Needed: Complete Your Student Profile</div>
            <p className="text-slate-300">{error}</p>
          </div>
          <button
            onClick={() => setActiveTab('profile')}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs whitespace-nowrap transition-colors text-center"
          >
            Enter Profile Details Now →
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-slate-400 space-y-3">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium">Evaluating profile criteria against active database rules...</p>
        </div>
      ) : results ? (
        <div className="space-y-6">
          
          {/* Urgent Deadline Notification Banner */}
          {deadlineAlerts && deadlineAlerts.length > 0 && (
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-950/60 via-slate-900 to-rose-950/60 border border-amber-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-bold text-amber-200">
                    ⏰ Imminent Deadline Alert ({deadlineAlerts.length} {deadlineAlerts.length === 1 ? 'scholarship closing soon' : 'scholarships closing soon'})
                  </div>
                  <div className="text-[11px] text-slate-300">
                    <strong>{deadlineAlerts[0].name}</strong>: {deadlineAlerts[0].message}
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedScholarshipId(deadlineAlerts[0].scholarship_id)
                  setActiveTab('details')
                }}
                className="shrink-0 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors"
              >
                View Closing Scholarship →
              </button>
            </div>
          )}

          {/* Summary Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-900/80 p-2 rounded-2xl border border-slate-800">
            <button
              onClick={() => setActiveSubTab('eligible')}
              className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                activeSubTab === 'eligible'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span>Eligible Scholarships</span>
              <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-950/80 text-emerald-200 border border-emerald-500/30 font-bold">
                {results.eligible_count}
              </span>
            </button>

            <button
              onClick={() => setActiveSubTab('not_eligible')}
              className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                activeSubTab === 'not_eligible'
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <XCircle className="w-4 h-4 text-rose-300" />
              <span>Not Eligible</span>
              <span className="px-2 py-0.5 rounded-full text-xs bg-rose-950/80 text-rose-200 border border-rose-500/30 font-bold">
                {results.not_eligible_count}
              </span>
            </button>
          </div>

          {/* ELIGIBLE SCHOLARSHIPS SECTION */}
          {activeSubTab === 'eligible' && (
            <div className="space-y-4">
              {results.eligible.length === 0 ? (
                <div className="text-center py-16 glass-panel rounded-3xl space-y-3">
                  <Info className="w-12 h-12 text-slate-500 mx-auto" />
                  <h3 className="text-lg font-bold text-white">No Fully Eligible Scholarships Found</h3>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    Check your profile parameters or switch to the "Not Eligible" tab to see which criteria failed and how to qualify.
                  </p>
                </div>
              ) : (
                results.eligible.map(({ scholarship: s }) => (
                  <div key={s.id} className="glass-card p-5 sm:p-6 rounded-3xl border border-emerald-500/30 space-y-4 hover:border-emerald-500/60 transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] sm:text-[11px] font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Eligible
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-indigo-300 text-[10px] sm:text-[11px] font-semibold border border-slate-700">
                            {s.provider_type}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] sm:text-[11px]">
                            {s.category}
                          </span>
                          {getDeadlineBadge(s.application_deadline)}
                        </div>

                        <h3 className="text-base sm:text-xl font-bold text-white hover:text-indigo-300 transition-colors cursor-pointer" onClick={() => { setSelectedScholarshipId(s.id); setActiveTab('details'); }}>
                          {s.name}
                        </h3>
                        <p className="text-xs text-slate-400 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-500" />
                          Provided by: <strong className="text-slate-300">{s.provider}</strong>
                        </p>
                      </div>

                      <div className="self-start sm:self-auto text-left sm:text-right shrink-0 bg-emerald-950/40 border border-emerald-500/20 p-2.5 sm:p-3 rounded-2xl">
                        <div className="text-[9px] sm:text-[10px] uppercase font-bold text-emerald-400">Award Benefit</div>
                        <div className="text-sm sm:text-base font-extrabold text-white">{s.benefit}</div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                      {s.description}
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs text-slate-400 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
                      <div>
                        <span className="block text-[10px] text-slate-500">Education Level</span>
                        <strong className="text-slate-200">{s.education_level}</strong>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-500">Target State</span>
                        <strong className="text-slate-200">{s.state}</strong>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-500">Max Income Cap</span>
                        <strong className="text-slate-200">{s.maximum_income > 0 ? `₹${s.maximum_income.toLocaleString('en-IN')}` : 'No Cap'}</strong>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-500">Deadline</span>
                        <strong className="text-rose-400">{s.application_deadline}</strong>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => { setSelectedScholarshipId(s.id); setActiveTab('details'); }}
                          className="px-3.5 sm:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-semibold border border-slate-700 transition-colors"
                        >
                          View Full Details
                        </button>
                        <button
                          onClick={() => onSaveScholarship(s.id)}
                          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-400 border border-slate-700 transition-colors"
                          title="Bookmark Scholarship"
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleWhatsAppShare(e, s)}
                          className="p-2 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-400 border border-emerald-500/30 transition-colors"
                          title="Share Eligible Scholarship to WhatsApp"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>

                      <a
                        href={s.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 sm:px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md shadow-emerald-600/25 transition-all flex items-center gap-1.5"
                      >
                        Apply Official Portal
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                  </div>
                ))
              )}
            </div>
          )}

          {/* NOT ELIGIBLE SCHOLARSHIPS SECTION */}
          {activeSubTab === 'not_eligible' && (
            <div className="space-y-4">
              {results.not_eligible.length === 0 ? (
                <div className="text-center py-16 glass-panel rounded-3xl space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                  <h3 className="text-lg font-bold text-white">Outstanding! You qualify for all active scholarships.</h3>
                </div>
              ) : (
                results.not_eligible.map(({ scholarship: s, failed_reasons }) => (
                  <div key={s.id} className="glass-card p-5 sm:p-6 rounded-3xl border border-rose-500/30 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] sm:text-[11px] font-bold flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" />
                            Not Eligible
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] sm:text-[11px]">
                            {s.provider_type}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] sm:text-[11px]">
                            {s.category}
                          </span>
                        </div>

                        <h3 className="text-base sm:text-xl font-bold text-white">{s.name}</h3>
                        <p className="text-xs text-slate-400 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-500" />
                          Provided by: <strong className="text-slate-300">{s.provider}</strong>
                        </p>
                      </div>

                      <div className="self-start sm:self-auto text-left sm:text-right shrink-0 bg-slate-900 border border-slate-800 p-2.5 sm:p-3 rounded-2xl">
                        <div className="text-[9px] sm:text-[10px] uppercase font-bold text-slate-400">Award Benefit</div>
                        <div className="text-sm sm:text-base font-extrabold text-slate-300">{s.benefit}</div>
                      </div>
                    </div>

                    {/* Failed Criteria Accordion Breakdown */}
                    <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 space-y-3">
                      <div 
                        onClick={() => toggleReasonExpand(s.id)}
                        className="flex items-center justify-between cursor-pointer text-xs font-bold text-rose-300"
                      >
                        <div className="flex items-center gap-2">
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                          <span>Why are you Not Eligible? ({failed_reasons.length} {failed_reasons.length === 1 ? 'condition' : 'conditions'} failed)</span>
                        </div>
                        {expandedReasons[s.id] ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                      </div>

                      <ul className="space-y-2 pt-1 border-t border-rose-900/50">
                        {failed_reasons.map((reason, idx) => (
                          <li key={idx} className="text-xs text-rose-200 flex items-start gap-2 bg-rose-950/60 p-2.5 rounded-xl border border-rose-800/40">
                            <span className="text-rose-400 font-bold shrink-0">•</span>
                            <span className="leading-relaxed">{reason}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center justify-between pt-2 text-xs">
                      <button
                        onClick={() => { setSelectedScholarshipId(s.id); setActiveTab('details'); }}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold border border-slate-700 transition-colors"
                      >
                        View Criteria & Details
                      </button>

                      <a
                        href={s.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-400 hover:text-white flex items-center gap-1 font-medium"
                      >
                        Official Website
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                  </div>
                ))
              )}
            </div>
          )}

        </div>
      ) : null}
    </div>
  )
}
