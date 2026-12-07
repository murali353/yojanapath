import React, { useState, useEffect } from 'react'
import { ExternalLink, ShieldCheck, ArrowLeft, Bookmark, Calendar, Building2, FileText, CheckCircle2, Phone, Mail, AlertTriangle, Share2 } from 'lucide-react'

export default function ScholarshipDetails({ scholarshipId, setActiveTab, onSaveScholarship }) {
  const [scholarship, setScholarship] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (scholarshipId) fetchDetails()
  }, [scholarshipId])

  const fetchDetails = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/scholarships/${scholarshipId}`)
      if (res.ok) {
        const data = await res.json()
        setScholarship(data)
      }
    } catch (err) {
      console.error('Failed to fetch scholarship details:', err)
    } finally {
      setLoading(false)
    }
  }

  const shareOnWhatsApp = () => {
    if (!scholarship) return
    const text = `🎓 *${scholarship.name}*\n💰 Award: ${scholarship.benefit}\n📅 Deadline: ${scholarship.application_deadline}\n🏛 Provider: ${scholarship.provider}\n🔗 Apply here: ${scholarship.official_url}\n\nShared via YojanaPath`
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank')
  }

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        Loading scholarship details...
      </div>
    )
  }

  if (!scholarship) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="text-slate-300">Scholarship not found.</p>
        <button onClick={() => setActiveTab('search')} className="text-xs text-indigo-400 underline">Back to Search</button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto py-6 sm:py-8 space-y-6 sm:space-y-8 px-4 sm:px-6">
      {/* Back Button */}
      <button
        onClick={() => setActiveTab('search')}
        className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Scholarships List
      </button>

      {/* Official Security Disclaimer Banner */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="text-xs">
            <span className="font-bold text-amber-300 block">Security Notice: Official Portal Redirection</span>
            <span className="text-slate-300"><strong>Apply only through the official website.</strong> We never collect application fees or password credentials.</span>
          </div>
        </div>

        <a
          href={scholarship.official_url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors"
        >
          Official Link
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Main Details Card */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-8">
        
        {/* Header Header */}
        <div className="space-y-4 border-b border-slate-800 pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold">
              {scholarship.provider_type}
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs">
              {scholarship.category}
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs">
              Domicile: {scholarship.state}
            </span>
          </div>

          <h1 className="text-3xl font-extrabold text-white leading-tight">{scholarship.name}</h1>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="text-xs text-slate-400">
              Provider: <strong className="text-slate-200">{scholarship.provider}</strong>
            </div>

            <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-right">
              <div className="text-[10px] uppercase font-bold text-emerald-400">Award / Benefit</div>
              <div className="text-lg font-extrabold text-white">{scholarship.benefit}</div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider text-indigo-400">About the Scholarship</h3>
          <p className="text-xs text-slate-300 leading-relaxed">{scholarship.description}</p>
        </div>

        {/* Eligibility Criteria Matrix */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider text-indigo-400">Database Eligibility Rules</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-500 block">Education Level Requirement</span>
              <span className="font-semibold text-white">{scholarship.education_level}</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-500 block">Course / Discipline</span>
              <span className="font-semibold text-white">{scholarship.course}</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-500 block">Maximum Family Income Cap</span>
              <span className="font-semibold text-white">
                {scholarship.maximum_income > 0 ? `₹${scholarship.maximum_income.toLocaleString('en-IN')} per annum` : 'No Income Cap'}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-500 block">Minimum Marks / CGPA Score</span>
              <span className="font-semibold text-white">
                {scholarship.minimum_marks > 0 ? `${scholarship.minimum_marks}%` : 'Passing Marks'}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-500 block">Gender Requirement</span>
              <span className="font-semibold text-white">{scholarship.gender_requirement}</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-500 block">Category Requirement</span>
              <span className="font-semibold text-white">{scholarship.category_requirement}</span>
            </div>
          </div>
        </div>

        {/* Required Documents */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider text-indigo-400">Required Documents Checklist</h3>
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start gap-3">
            <FileText className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div>{scholarship.required_documents}</div>
          </div>
        </div>

        {/* Deadlines & Contact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-800 text-xs">
          <div className="space-y-1">
            <span className="text-slate-500 flex items-center gap-1.5"><Calendar className="w-4 h-4 text-indigo-400" /> Key Dates</span>
            <div className="text-slate-300">Application Window: <strong>{scholarship.application_start}</strong> to <strong className="text-rose-400">{scholarship.application_deadline}</strong></div>
          </div>

          <div className="space-y-1">
            <span className="text-slate-500 flex items-center gap-1.5"><Mail className="w-4 h-4 text-indigo-400" /> Helpdesk Contact</span>
            <div className="text-slate-300">{scholarship.contact || 'Refer to official portal helpdesk'}</div>
          </div>
        </div>

        {/* Primary CTA */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={() => onSaveScholarship(scholarship.id)}
              className="flex-1 sm:flex-initial px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center justify-center gap-2 transition-colors"
            >
              <Bookmark className="w-4 h-4 text-amber-400" /> Save Bookmark
            </button>

            <button
              onClick={shareOnWhatsApp}
              className="flex-1 sm:flex-initial px-5 py-3 rounded-2xl bg-emerald-950/70 hover:bg-emerald-900/70 text-emerald-300 font-semibold text-xs border border-emerald-500/30 flex items-center justify-center gap-2 transition-colors"
              title="Share with classmates on WhatsApp"
            >
              <Share2 className="w-4 h-4 text-emerald-400" /> Share on WhatsApp
            </button>
          </div>

          <a
            href={scholarship.official_url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-sm shadow-xl shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all"
          >
            Apply Now on Official Website
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

      </div>
    </div>
  )
}
