import React from 'react'
import { Sparkles, CheckCircle2, ShieldCheck, Search, Users, Award, BookOpen, ArrowRight, Building2, HeartHandshake, Landmark, GraduationCap } from 'lucide-react'

export default function LandingPage({ setActiveTab, openAuthModal, user }) {
  return (
    <div className="space-y-16 py-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-indigo-950/60 via-slate-900 to-slate-900 border border-slate-800 p-8 sm:p-14 text-center">
        {/* Glow backdrop */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />

        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            Community-Based College Platform
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Never Miss a <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent">Scholarship</span> You Deserve
          </h1>

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed font-normal">
            Information about government, corporate CSR, bank, NGO, and university grants is scattered across hundreds of sites. We consolidate them in one place with a transparent, <strong>Rule-Based Eligibility Engine</strong>.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {user ? (
              <button
                onClick={() => setActiveTab('find')}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-base shadow-xl shadow-emerald-600/30 hover:shadow-emerald-600/50 hover:scale-105 transition-all flex items-center justify-center gap-3"
              >
                <Sparkles className="w-5 h-5 text-emerald-200" />
                Check My Eligibility Now
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={() => openAuthModal('register')}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-emerald-500 text-white font-bold text-base shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-105 transition-all flex items-center justify-center gap-3"
              >
                Get Started as Student
                <ArrowRight className="w-5 h-5" />
              </button>
            )}

            <button
              onClick={() => setActiveTab('search')}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl glass-panel border border-slate-700 text-slate-200 font-semibold text-base hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
            >
              <Search className="w-5 h-5 text-indigo-400" />
              Browse All Scholarships
            </button>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Zero AI percentage match guessing</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Clear Eligible / Not Eligible status</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Direct Official Application Links</span>
          </div>
        </div>
      </section>

      {/* Community Problem & Solution Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass-panel p-8 rounded-3xl border border-rose-500/20 relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-4">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">The Community Challenge</h3>
          <p className="text-slate-300 text-sm leading-relaxed">
            Thousands of deserving students forfeit millions in financial aid every year because eligibility rules are complex, dispersed across separate government web portals, corporate trust PDFs, and NGO announcements, leading to deadline misses.
          </p>
        </div>

        <div className="glass-panel p-8 rounded-3xl border border-emerald-500/20 relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Our Solution</h3>
          <p className="text-slate-300 text-sm leading-relaxed">
            Our platform brings all scholarship providers into a single rule-based system. Students enter their profile once and instantly see scholarships where they meet 100% of criteria, or get exact line-item reasons for failed conditions.
          </p>
        </div>
      </section>

      {/* Diversity of Sources Covered */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Comprehensive Funding Sources</h2>
          <p className="text-slate-400 text-sm">We aggregate opportunities from every major educational grant provider type</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { icon: Landmark, name: "Central Govt", color: "from-amber-500/20 to-amber-900/10 border-amber-500/30 text-amber-400" },
            { icon: Building2, name: "State Govt", color: "from-blue-500/20 to-blue-900/10 border-blue-500/30 text-blue-400" },
            { icon: Building2, name: "Corporate CSR", color: "from-indigo-500/20 to-indigo-900/10 border-indigo-500/30 text-indigo-400" },
            { icon: Landmark, name: "Banks", color: "from-emerald-500/20 to-emerald-900/10 border-emerald-500/30 text-emerald-400" },
            { icon: HeartHandshake, name: "NGOs & Trusts", color: "from-purple-500/20 to-purple-900/10 border-purple-500/30 text-purple-400" },
            { icon: GraduationCap, name: "Universities", color: "from-teal-500/20 to-teal-900/10 border-teal-500/30 text-teal-400" }
          ].map((item, idx) => (
            <div key={idx} className={`p-4 rounded-2xl bg-gradient-to-b ${item.color} border text-center space-y-2 flex flex-col items-center justify-center hover:scale-105 transition-transform`}>
              <item.icon className="w-6 h-6" />
              <div className="text-xs font-semibold text-slate-200">{item.name}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Process Flow */}
      <section className="glass-panel p-8 sm:p-12 rounded-3xl space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">How It Works</h2>
          <p className="text-slate-400 text-sm">Four simple steps to discover and apply for eligible financial aid</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { step: "01", title: "Fill Profile", desc: "Enter your academic, financial, and personal background details." },
            { step: "02", title: "Rule Check", desc: "Our database rule engine compares your profile against active scholarship criteria." },
            { step: "03", title: "Eligible vs Not", desc: "View eligible scholarships or see exact reasons why a criterion failed." },
            { step: "04", title: "Apply Safely", desc: "Directly visit the official provider website to submit your application." }
          ].map((s, idx) => (
            <div key={idx} className="glass-card p-6 rounded-2xl relative space-y-3">
              <span className="text-4xl font-extrabold text-indigo-500/30">{s.step}</span>
              <h4 className="text-lg font-bold text-white">{s.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
