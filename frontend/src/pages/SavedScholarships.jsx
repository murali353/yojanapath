import React, { useState, useEffect } from 'react'
import { Bookmark, Trash2, ExternalLink, Building2 } from 'lucide-react'

export default function SavedScholarships({ setSelectedScholarshipId, setActiveTab }) {
  const [savedList, setSavedList] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSaved()
  }, [])

  const fetchSaved = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('auth_token')
      const res = await fetch('/api/student/saved', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setSavedList(data)
      }
    } catch (err) {
      console.error('Error fetching saved scholarships:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleUnsave = async (id) => {
    try {
      const token = localStorage.getItem('auth_token')
      await fetch(`/api/student/saved/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      setSavedList(prev => prev.filter(s => s.id !== id))
    } catch (err) {
      console.error('Failed to unsave scholarship:', err)
    }
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:py-8 space-y-6 sm:space-y-8 px-4 sm:px-6">
      {/* Banner */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
          <Bookmark className="w-7 h-7 text-amber-400" />
          My Saved Scholarships
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Keep track of deadline reminders and official links for your shortlisted financial aid opportunities.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading saved bookmarks...
        </div>
      ) : savedList.length === 0 ? (
        <div className="text-center py-16 glass-panel rounded-3xl space-y-3">
          <Bookmark className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Saved Scholarships Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Click the bookmark icon on any scholarship card to save it here for quick access later.
          </p>
          <button
            onClick={() => setActiveTab('find')}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs"
          >
            Find Scholarships
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {savedList.map((s) => (
            <div key={s.id} className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[11px] font-semibold border border-indigo-500/30">
                      {s.provider_type}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[11px]">
                      {s.category}
                    </span>
                  </div>

                  <h3
                    onClick={() => { setSelectedScholarshipId(s.id); setActiveTab('details'); }}
                    className="text-lg font-bold text-white hover:text-indigo-300 transition-colors cursor-pointer"
                  >
                    {s.name}
                  </h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-500" />
                    Provider: <strong className="text-slate-300">{s.provider}</strong>
                  </p>
                </div>

                <div className="text-right shrink-0 bg-slate-900 border border-slate-800 p-3 rounded-2xl">
                  <div className="text-[10px] uppercase font-bold text-indigo-400">Award Benefit</div>
                  <div className="text-base font-extrabold text-white">{s.benefit}</div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { setSelectedScholarshipId(s.id); setActiveTab('details'); }}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold border border-slate-700 transition-colors"
                  >
                    View Details
                  </button>

                  <button
                    onClick={() => handleUnsave(s.id)}
                    className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-rose-900/30 border border-slate-800 hover:border-rose-700 text-slate-400 hover:text-rose-300 transition-colors flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>

                <a
                  href={s.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"
                >
                  Official Site
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
