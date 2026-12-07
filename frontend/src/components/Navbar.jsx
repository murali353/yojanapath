import React, { useState } from 'react'
import { GraduationCap, Search, CheckCircle2, Bookmark, User, Shield, LogOut, Sparkles, Menu, X, Bell, ExternalLink, Clock, AlertTriangle } from 'lucide-react'

export default function Navbar({
  activeTab,
  setActiveTab,
  user,
  onLogout,
  openAuthModal,
  deadlineAlerts = [],
  criticalCount = 0,
  setSelectedScholarshipId
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  const handleNavClick = (tab) => {
    setActiveTab(tab)
    setMobileMenuOpen(false)
    setNotificationsOpen(false)
  }

  const handleAlertClick = (scholarshipId) => {
    if (setSelectedScholarshipId) {
      setSelectedScholarshipId(scholarshipId)
      setActiveTab('details')
    }
    setNotificationsOpen(false)
    setMobileMenuOpen(false)
  }

  return (
    <nav className="sticky top-0 z-50 glass-panel border-b border-slate-800 bg-slate-900/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div 
            onClick={() => handleNavClick('landing')} 
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="font-bold text-lg bg-gradient-to-r from-white via-slate-100 to-indigo-300 bg-clip-text text-transparent">
                YojanaPath
              </span>
              <span className="block text-[10px] font-medium tracking-wider text-emerald-400 uppercase">
                Community Platform
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1 bg-slate-800/60 p-1.5 rounded-xl border border-slate-700/50">
            <button
              onClick={() => handleNavClick('search')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'search'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <Search className="w-4 h-4" />
              Search All
            </button>

            {user?.role === 'student' && (
              <>
                <button
                  onClick={() => handleNavClick('find')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'find'
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-emerald-300" />
                  Find Eligible
                </button>

                <button
                  onClick={() => handleNavClick('profile')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'profile'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                  }`}
                >
                  <User className="w-4 h-4" />
                  My Profile
                </button>

                <button
                  onClick={() => handleNavClick('saved')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'saved'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                  Saved
                </button>
              </>
            )}

            {user?.role === 'admin' && (
              <>
                <button
                  onClick={() => handleNavClick('admin-dashboard')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'admin-dashboard'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                  }`}
                >
                  <Shield className="w-4 h-4 text-amber-400" />
                  Admin Dashboard
                </button>

                <button
                  onClick={() => handleNavClick('manage-scholarships')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'manage-scholarships'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                  }`}
                >
                  Manage Scholarships
                </button>
              </>
            )}
          </div>

          {/* Desktop User Profile / Auth Action */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                {/* Notification Bell (Students) */}
                {user.role === 'student' && (
                  <div className="relative">
                    <button
                      onClick={() => setNotificationsOpen(!notificationsOpen)}
                      className="relative p-2 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                      title="Deadline Notifications"
                    >
                      <Bell className="w-4 h-4" />
                      {deadlineAlerts.length > 0 && (
                        <span className={`absolute -top-1 -right-1 px-1.5 py-0.2 min-w-[18px] h-[18px] rounded-full text-[10px] font-bold text-white flex items-center justify-center ${
                          criticalCount > 0 ? 'bg-rose-600 animate-pulse' : 'bg-amber-500'
                        }`}>
                          {deadlineAlerts.length}
                        </span>
                      )}
                    </button>

                    {/* Notifications Dropdown Panel */}
                    {notificationsOpen && (
                      <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl p-4 space-y-3 z-50 animate-in fade-in slide-in-from-top-2">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-indigo-400" />
                            <span className="text-xs font-bold text-white uppercase tracking-wider">
                              Approaching Deadlines
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold text-indigo-400">
                            {deadlineAlerts.length} {deadlineAlerts.length === 1 ? 'Notice' : 'Notices'}
                          </span>
                        </div>

                        {deadlineAlerts.length === 0 ? (
                          <div className="text-center py-6 text-xs text-slate-400 space-y-1">
                            <p className="font-semibold text-slate-300">No Imminent Deadlines</p>
                            <p className="text-[11px]">All your eligible & saved scholarships have deadlines well in the future.</p>
                          </div>
                        ) : (
                          <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                            {deadlineAlerts.map((alert) => (
                              <div
                                key={alert.scholarship_id}
                                className={`p-3 rounded-2xl border text-xs space-y-2 transition-all ${
                                  alert.urgency === 'critical'
                                    ? 'bg-rose-950/40 border-rose-500/30'
                                    : 'bg-amber-950/30 border-amber-500/30'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div
                                    onClick={() => handleAlertClick(alert.scholarship_id)}
                                    className="font-bold text-slate-100 hover:text-indigo-300 cursor-pointer line-clamp-1"
                                  >
                                    {alert.name}
                                  </div>
                                  <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    alert.urgency === 'critical'
                                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse'
                                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                  }`}>
                                    {alert.days_remaining === 0 ? 'Closes Today!' : `${alert.days_remaining}d left`}
                                  </span>
                                </div>

                                <div className="text-[11px] text-slate-300 flex items-center justify-between">
                                  <span>Award: <strong className="text-emerald-400">{alert.benefit}</strong></span>
                                  <span className="text-slate-400">Due: {alert.deadline}</span>
                                </div>

                                <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[11px]">
                                  <button
                                    onClick={() => handleAlertClick(alert.scholarship_id)}
                                    className="text-indigo-400 hover:underline font-semibold"
                                  >
                                    View Criteria →
                                  </button>
                                  <a
                                    href={alert.official_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-emerald-400 hover:underline flex items-center gap-1 font-semibold"
                                  >
                                    Official Portal <ExternalLink className="w-3 h-3" />
                                  </a>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="text-right">
                  <div className="text-xs font-semibold text-slate-200">{user.name}</div>
                  <div className="text-[10px] text-indigo-400 capitalize">{user.role} Account</div>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 rounded-xl bg-slate-800 border border-slate-700 hover:bg-rose-900/30 hover:border-rose-700 text-slate-300 hover:text-rose-400 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openAuthModal('login')}
                  className="px-4 py-2 text-sm font-medium text-slate-200 hover:text-white transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => openAuthModal('register')}
                  className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 rounded-xl shadow-lg shadow-indigo-600/25 transition-all transform hover:-translate-y-0.5"
                >
                  Get Started
                </button>
              </div>
            )}
          </div>

          {/* Mobile Actions (Bell & Hamburger) */}
          <div className="flex items-center gap-2 md:hidden">
            {user && user.role === 'student' && (
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-200 hover:text-white"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {deadlineAlerts.length > 0 && (
                  <span className={`absolute -top-1 -right-1 px-1.5 py-0.2 min-w-[16px] h-[16px] rounded-full text-[9px] font-bold text-white flex items-center justify-center ${
                    criticalCount > 0 ? 'bg-rose-600 animate-pulse' : 'bg-amber-500'
                  }`}>
                    {deadlineAlerts.length}
                  </span>
                )}
              </button>
            )}

            {user && (
              <span className="text-xs font-medium text-slate-300 truncate max-w-[100px]">
                {user.name.split(' ')[0]}
              </span>
            )}
            <button
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen)
                setNotificationsOpen(false)
              }}
              className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-200 hover:text-white hover:bg-slate-700 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Notifications Dropdown */}
      {notificationsOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-900/95 backdrop-blur-xl px-4 py-4 space-y-3 shadow-2xl animate-in slide-in-from-top duration-200">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-indigo-400" /> Approaching Deadlines ({deadlineAlerts.length})
            </span>
            <button
              onClick={() => setNotificationsOpen(false)}
              className="text-xs text-slate-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {deadlineAlerts.length === 0 ? (
            <p className="text-xs text-slate-400 py-3 text-center">No scholarship deadlines within the next 15 days.</p>
          ) : (
            <div className="max-h-64 overflow-y-auto space-y-2">
              {deadlineAlerts.map((alert) => (
                <div
                  key={alert.scholarship_id}
                  className={`p-3 rounded-2xl border text-xs space-y-1.5 ${
                    alert.urgency === 'critical' ? 'bg-rose-950/40 border-rose-500/30' : 'bg-amber-950/30 border-amber-500/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      onClick={() => handleAlertClick(alert.scholarship_id)}
                      className="font-bold text-slate-200 hover:text-indigo-300 cursor-pointer"
                    >
                      {alert.name}
                    </span>
                    <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300">
                      {alert.days_remaining}d left
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 flex justify-between">
                    <span>{alert.benefit}</span>
                    <span className="text-slate-400">Due: {alert.deadline}</span>
                  </div>
                  <div className="flex justify-between pt-1 text-[11px]">
                    <button
                      onClick={() => handleAlertClick(alert.scholarship_id)}
                      className="text-indigo-400 font-semibold"
                    >
                      View Details →
                    </button>
                    <a
                      href={alert.official_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 font-semibold flex items-center gap-1"
                    >
                      Apply <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Mobile Drawer Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-900/95 backdrop-blur-xl px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top duration-200 shadow-2xl">
          {user && (
            <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-white">{user.name}</div>
                <div className="text-[11px] text-indigo-400 capitalize">{user.email} • {user.role}</div>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false)
                  onLogout()
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-medium"
              >
                <LogOut className="w-3.5 h-3.5" /> Logout
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-1.5 pt-1">
            <button
              onClick={() => handleNavClick('search')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'search'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Search className="w-4 h-4" />
              Search All Scholarships
            </button>

            {user?.role === 'student' && (
              <>
                <button
                  onClick={() => handleNavClick('find')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    activeTab === 'find'
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  Find Eligible Scholarships
                </button>

                <button
                  onClick={() => handleNavClick('profile')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    activeTab === 'profile'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <User className="w-4 h-4" />
                  My Student Profile
                </button>

                <button
                  onClick={() => handleNavClick('saved')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    activeTab === 'saved'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                  Saved Scholarships
                </button>
              </>
            )}

            {user?.role === 'admin' && (
              <>
                <button
                  onClick={() => handleNavClick('admin-dashboard')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    activeTab === 'admin-dashboard'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Shield className="w-4 h-4 text-amber-400" />
                  Admin Dashboard
                </button>

                <button
                  onClick={() => handleNavClick('manage-scholarships')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    activeTab === 'manage-scholarships'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  Manage Scholarships
                </button>
              </>
            )}

            {!user && (
              <div className="pt-2 grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    openAuthModal('login')
                  }}
                  className="w-full py-3 text-center rounded-xl bg-slate-800 border border-slate-700 text-sm font-semibold text-white hover:bg-slate-700"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    openAuthModal('register')
                  }}
                  className="w-full py-3 text-center rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30"
                >
                  Get Started
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
