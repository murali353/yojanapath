import React from 'react'
import { GraduationCap, Heart, ExternalLink, ShieldCheck } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-800 bg-slate-950/80 backdrop-blur-md py-12 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Community Problem & Mission Statement */}
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold text-white">YojanaPath</span>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed max-w-lg">
            <strong>Community Problem:</strong> Students often miss out on vital scholarship opportunities because information is fragmented across government portals, corporate CSR initiatives, banks, NGOs, and universities.
          </p>
          <p className="text-slate-400 text-xs leading-relaxed max-w-lg">
            <strong>Our Solution:</strong> A centralized community platform that aggregates financial aid opportunities and uses a transparent, rule-based database engine to help students determine their true eligibility.
          </p>
        </div>

        {/* Categories Covered */}
        <div>
          <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">Coverage</h4>
          <ul className="space-y-1.5 text-xs text-slate-400">
            <li>• Central & State Government Grants</li>
            <li>• Corporate / CSR Scholarships</li>
            <li>• Bank Educational Crisis Support</li>
            <li>• NGO & Foundation Aid</li>
            <li>• Women & Disability Reserved Grants</li>
            <li>• Sports & Merit Fellowships</li>
          </ul>
        </div>

        {/* Disclaimer & Trust */}
        <div>
          <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3">Official Notice</h4>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              100% Official Links Only
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">
              We never collect fees or application forms directly. Students are always redirected to the official government or provider portals to apply safely.
            </p>
          </div>
        </div>

      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-slate-900 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
        <div>© 2026 YojanaPath. Community Platform.</div>
        <div className="flex items-center gap-1 mt-2 sm:mt-0">
          Built with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for College Students across India.
        </div>
      </div>
    </footer>
  )
}
