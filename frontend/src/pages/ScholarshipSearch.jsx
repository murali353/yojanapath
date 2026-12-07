import React, { useState, useEffect } from 'react'
import { Search, Filter, RefreshCw, ExternalLink, Bookmark, Building2, Calendar, Award, Share2, ChevronDown, ChevronUp } from 'lucide-react'
import { INDIA_STATES_AND_DISTRICTS } from '../utils/indiaStates'

export default function ScholarshipSearch({ setSelectedScholarshipId, setActiveTab, onSaveScholarship }) {
  const [scholarships, setScholarships] = useState([])
  const [loading, setLoading] = useState(true)

  // Filters state
  const [query, setQuery] = useState('')
  const [providerType, setProviderType] = useState('All')
  const [educationLevel, setEducationLevel] = useState('Any')
  const [course, setCourse] = useState('Any')
  const [category, setCategory] = useState('All')
  const [state, setState] = useState('All India')

  // Mobile filters toggle
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  // Active filters count
  const activeFilterCount = [
    providerType !== 'All',
    educationLevel !== 'Any',
    course !== 'Any',
    category !== 'All',
    state !== 'All India',
    Boolean(query.trim())
  ].filter(Boolean).length

  useEffect(() => {
    fetchScholarships()
  }, [providerType, educationLevel, course, category, state])

  const fetchScholarships = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (query) params.append('query', query)
      if (providerType !== 'All') params.append('provider_type', providerType)
      if (educationLevel !== 'Any') params.append('education_level', educationLevel)
      if (course !== 'Any') params.append('course', course)
      if (category !== 'All') params.append('category', category)
      if (state !== 'All India') params.append('state', state)

      const res = await fetch(`/api/scholarships?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        setScholarships(data)
      }
    } catch (err) {
      console.error('Failed to search scholarships:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    fetchScholarships()
    setMobileFiltersOpen(false)
  }

  const resetFilters = () => {
    setQuery('')
    setProviderType('All')
    setEducationLevel('Any')
    setCourse('Any')
    setCategory('All')
    setState('All India')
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
          Active ({diffDays} days left)
        </span>
      )
    }
  }

  const handleWhatsAppShare = (e, s) => {
    e.stopPropagation()
    const msg = `🎓 *${s.name}*\n💰 Award: ${s.benefit}\n📅 Deadline: ${s.application_deadline}\n🏛 Provider: ${s.provider}\n🔗 Apply Official: ${s.official_url}\n\nShared via YojanaPath Platform`
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank')
  }

  return (
    <div className="max-w-7xl mx-auto py-6 sm:py-8 space-y-6 sm:space-y-8 px-4 sm:px-6">
      {/* Title */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Search & Browse Scholarships</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Explore all active scholarships across government, corporate CSR, bank, NGO, and university providers with multi-criteria filters.
        </p>
      </div>

      {/* Mobile Filters Toggle Button */}
      <div className="lg:hidden">
        <button
          onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
          className="w-full flex items-center justify-between p-4 rounded-2xl bg-slate-800/90 border border-slate-700 text-white font-semibold text-sm shadow-md transition-all"
        >
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-indigo-400" />
            <span>Filter Scholarships</span>
            {activeFilterCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-xs font-bold">
                {activeFilterCount} Active
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs text-indigo-400">
            {mobileFiltersOpen ? (
              <>Hide <ChevronUp className="w-4 h-4" /></>
            ) : (
              <>Show <ChevronDown className="w-4 h-4" /></>
            )}
          </div>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
        
        {/* Sidebar Filters */}
        <div className={`lg:col-span-1 glass-panel p-6 rounded-3xl border border-slate-800 space-y-6 h-fit ${mobileFiltersOpen ? 'block' : 'hidden lg:block'}`}>
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Filter className="w-4 h-4 text-indigo-400" /> Filter Directory
            </h3>
            <button
              onClick={resetFilters}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Reset
            </button>
          </div>

          <form onSubmit={handleSearchSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Keyword Search</label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. SSP, Pragati, Tata..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Provider Type</label>
              <select
                value={providerType}
                onChange={(e) => setProviderType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="All">All Providers</option>
                <option value="Government">Government (Central)</option>
                <option value="State Government">State Government</option>
                <option value="Corporate/CSR">Corporate / CSR</option>
                <option value="Bank">Bank Scholarships</option>
                <option value="NGO">NGO Scholarships</option>
                <option value="Foundation">Foundation Scholarships</option>
                <option value="College/University">College / University</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Education Level</label>
              <select
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Any">Any Education Level</option>
                <option value="School">School (Class 10-12)</option>
                <option value="Undergraduate">Undergraduate</option>
                <option value="Postgraduate">Postgraduate</option>
                <option value="Diploma">Diploma</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Course Discipline</label>
              <select
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Any">Any Discipline</option>
                <option value="Engineering">Engineering</option>
                <option value="Medical">Medical</option>
                <option value="Science">Science</option>
                <option value="Arts">Arts</option>
                <option value="Commerce">Commerce</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Scholarship Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="All">All Categories</option>
                <option value="Merit-Based">Merit-Based</option>
                <option value="Need-Based">Need-Based</option>
                <option value="Women">Women Scholarships</option>
                <option value="Disability">Disability Scholarships</option>
                <option value="Sports">Sports Scholarships</option>
                <option value="Community-Specific">Community-Specific</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target State</label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="All India">All India</option>
                {Object.keys(INDIA_STATES_AND_DISTRICTS).map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors shadow-md shadow-indigo-600/30"
            >
              Apply Search Filters
            </button>
          </form>
        </div>

        {/* Results List */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400 px-2">
            <span>Showing <strong>{scholarships.length}</strong> scholarships available</span>
          </div>

          {loading ? (
            <div className="py-20 text-center text-slate-400">
              <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              Loading scholarship directory...
            </div>
          ) : scholarships.length === 0 ? (
            <div className="text-center py-16 glass-panel rounded-3xl space-y-2">
              <p className="text-sm text-slate-300 font-semibold">No scholarships match your exact filter criteria.</p>
              <button onClick={resetFilters} className="text-xs text-indigo-400 underline font-medium">Clear filters</button>
            </div>
          ) : (
            scholarships.map((s) => (
              <div key={s.id} className="glass-card p-5 sm:p-6 rounded-3xl border border-slate-800 space-y-4 hover:border-slate-700 transition-all">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] sm:text-[11px] font-semibold border border-indigo-500/30">
                        {s.provider_type}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] sm:text-[11px]">
                        {s.category}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] sm:text-[11px]">
                        State: {s.state}
                      </span>
                      {getDeadlineBadge(s.application_deadline)}
                    </div>

                    <h3
                      onClick={() => { setSelectedScholarshipId(s.id); setActiveTab('details'); }}
                      className="text-base sm:text-lg font-bold text-white hover:text-indigo-300 transition-colors cursor-pointer"
                    >
                      {s.name}
                    </h3>
                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-500" />
                      Provided by: <strong className="text-slate-300">{s.provider}</strong>
                    </p>
                  </div>

                  <div className="self-start sm:self-auto text-left sm:text-right shrink-0 bg-slate-900 border border-slate-800 p-2.5 sm:p-3 rounded-2xl">
                    <div className="text-[9px] sm:text-[10px] uppercase font-bold text-indigo-400">Award Benefit</div>
                    <div className="text-sm sm:text-base font-extrabold text-white">{s.benefit}</div>
                  </div>
                </div>

                <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                  {s.description}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => { setSelectedScholarshipId(s.id); setActiveTab('details'); }}
                      className="px-3.5 sm:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold border border-slate-700 transition-colors text-xs"
                    >
                      View Details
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
                      title="Share to WhatsApp"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>

                  <a
                    href={s.official_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"
                  >
                    Official Portal
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

              </div>
            ))
          )}
        </div>

      </div>
    </div>
  )
}
