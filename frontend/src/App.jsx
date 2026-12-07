import React, { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import LandingPage from './pages/LandingPage'
import AuthModal from './pages/AuthModal'
import StudentProfile from './pages/StudentProfile'
import FindScholarships from './pages/FindScholarships'
import ScholarshipSearch from './pages/ScholarshipSearch'
import ScholarshipDetails from './pages/ScholarshipDetails'
import SavedScholarships from './pages/SavedScholarships'
import AdminDashboard from './pages/AdminDashboard'
import ManageScholarships from './pages/ManageScholarships'
import AddEditScholarshipModal from './pages/AddEditScholarshipModal'
import { supabase } from './supabaseClient'

export default function App() {
  const [activeTab, setActiveTab] = useState('landing')
  const [user, setUser] = useState(null)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authMode, setAuthMode] = useState('login')

  const [selectedScholarshipId, setSelectedScholarshipId] = useState(null)
  
  // Admin modals
  const [addEditModalOpen, setAddEditModalOpen] = useState(false)
  const [scholarshipToEdit, setScholarshipToEdit] = useState(null)

  // Notification toast
  const [toast, setToast] = useState(null)

  // Deadline Approaching Alerts
  const [deadlineAlerts, setDeadlineAlerts] = useState([])
  const [criticalCount, setCriticalCount] = useState(0)

  useEffect(() => {
    checkCurrentUser()

    // Detect recovery tokens or reset-password path from Supabase email redirect
    const hash = window.location.hash || ''
    const search = window.location.search || ''
    const path = window.location.pathname || ''
    if (hash.includes('type=recovery') || search.includes('type=recovery') || path === '/reset-password') {
      setAuthMode('reset-password')
      setAuthModalOpen(true)
    }

    const unsubscribe = setupSupabaseAuthListener()
    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [])

  const checkCurrentUser = async () => {
    const token = localStorage.getItem('auth_token')
    if (!token) return
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const userData = await res.json()
        setUser(userData)
      } else {
        localStorage.removeItem('auth_token')
      }
    } catch (err) {
      console.error('Session sync error:', err)
    }
  }

  useEffect(() => {
    if (user && user.role === 'student') {
      fetchDeadlineAlerts()
    } else {
      setDeadlineAlerts([])
      setCriticalCount(0)
    }
  }, [user])

  const fetchDeadlineAlerts = async () => {
    const token = localStorage.getItem('auth_token')
    if (!token) return
    try {
      const res = await fetch('/api/student/deadline-alerts', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setDeadlineAlerts(data.alerts || [])
        setCriticalCount(data.critical_count || 0)
      }
    } catch (err) {
      console.error('Failed to fetch deadline alerts:', err)
    }
  }

  const setupSupabaseAuthListener = () => {
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      // 1. Explicit Password Recovery event from Supabase
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('reset-password')
        setAuthModalOpen(true)
        showToast('Password recovery session active. Please enter your new password.')
        return
      }

      // 2. Regular Signed In event (Google OAuth)
      if (event === 'SIGNED_IN' && session?.user) {
        // Guard: If URL has recovery tokens, do not treat as Google OAuth
        const hash = window.location.hash || ''
        const search = window.location.search || ''
        if (hash.includes('type=recovery') || search.includes('type=recovery')) {
          setAuthMode('reset-password')
          setAuthModalOpen(true)
          return
        }

        // Only sync if signed in via Google provider
        const isGoogle = session.user.app_metadata?.provider === 'google' ||
                         session.user.identities?.some(id => id.provider === 'google')
        if (!isGoogle) {
          return
        }

        try {
          const res = await fetch('/api/auth/google-sync', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(session.access_token ? { Authorization: `Bearer ${session.access_token}` } : {})
            },
            body: JSON.stringify({
              email: session.user.email,
              name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
              sub: session.user.id
            })
          })
          if (res.ok) {
            const data = await res.json()
            localStorage.setItem('auth_token', data.access_token)
            setUser(data.user)
            showToast(`Signed in with Google as ${data.user.name}`)
            if (data.user.role === 'admin') {
              setActiveTab('admin-dashboard')
            } else if (!data.user.is_profile_completed) {
              setActiveTab('profile')
              showToast('First-time login! Please enter and save your personal details.')
            } else {
              setActiveTab('find')
            }
          }
        } catch (err) {
          console.error('Google OAuth sync error:', err)
        }
      }
    })

    return () => {
      authListener?.subscription?.unsubscribe()
    }
  }

  const showToast = (message) => {
    setToast(message)
    setTimeout(() => setToast(null), 4000)
  }

  const handleLogout = async () => {
    localStorage.removeItem('auth_token')
    await supabase.auth.signOut()
    setUser(null)
    setActiveTab('landing')
    showToast('Signed out successfully.')
  }

  const openAuthModal = (mode = 'login') => {
    setAuthMode(mode)
    setAuthModalOpen(true)
  }

  const handleAuthSuccess = (userData) => {
    setUser(userData)
    showToast(`Welcome, ${userData.name}!`)
    if (userData.role === 'admin') {
      setActiveTab('admin-dashboard')
    } else if (!userData.is_profile_completed) {
      setActiveTab('profile')
      showToast('First-time login! Please enter and save your personal details.')
    } else {
      setActiveTab('find')
    }
  }

  const handleSaveScholarship = async (id) => {
    if (!user) {
      openAuthModal('login')
      return
    }
    try {
      const token = localStorage.getItem('auth_token')
      const res = await fetch(`/api/student/saved/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        showToast('Scholarship bookmarked to your account!')
        fetchDeadlineAlerts()
      }
    } catch (err) {
      console.error('Save error:', err)
    }
  }

  const handleOpenAddModal = () => {
    setScholarshipToEdit(null)
    setAddEditModalOpen(true)
  }

  const handleOpenEditModal = (sch) => {
    setScholarshipToEdit(sch)
    setAddEditModalOpen(true)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-indigo-600 text-white text-xs font-semibold shadow-2xl shadow-indigo-600/40 border border-indigo-400 animate-in fade-in slide-in-from-bottom-5">
          ✨ {toast}
        </div>
      )}

      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
        openAuthModal={openAuthModal}
        deadlineAlerts={deadlineAlerts}
        criticalCount={criticalCount}
        setSelectedScholarshipId={setSelectedScholarshipId}
      />

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {activeTab === 'landing' && (
          <LandingPage
            setActiveTab={setActiveTab}
            openAuthModal={openAuthModal}
            user={user}
          />
        )}

        {activeTab === 'search' && (
          <ScholarshipSearch
            setSelectedScholarshipId={setSelectedScholarshipId}
            setActiveTab={setActiveTab}
            onSaveScholarship={handleSaveScholarship}
          />
        )}

        {activeTab === 'find' && (
          <FindScholarships
            setSelectedScholarshipId={setSelectedScholarshipId}
            setActiveTab={setActiveTab}
            onSaveScholarship={handleSaveScholarship}
            deadlineAlerts={deadlineAlerts}
          />
        )}

        {activeTab === 'profile' && (
          <StudentProfile
            onProfileSaved={() => {
              showToast('Profile updated!')
              fetchDeadlineAlerts()
            }}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'details' && (
          <ScholarshipDetails
            scholarshipId={selectedScholarshipId}
            setActiveTab={setActiveTab}
            onSaveScholarship={handleSaveScholarship}
          />
        )}

        {activeTab === 'saved' && (
          <SavedScholarships
            setSelectedScholarshipId={setSelectedScholarshipId}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'admin-dashboard' && (
          <AdminDashboard
            setActiveTab={setActiveTab}
            onOpenAddModal={handleOpenAddModal}
          />
        )}

        {activeTab === 'manage-scholarships' && (
          <ManageScholarships
            onOpenAddModal={handleOpenAddModal}
            onOpenEditModal={handleOpenEditModal}
          />
        )}

      </main>

      {/* Footer */}
      <Footer />

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
        onAuthSuccess={handleAuthSuccess}
      />

      <AddEditScholarshipModal
        isOpen={addEditModalOpen}
        onClose={() => setAddEditModalOpen(false)}
        scholarshipToEdit={scholarshipToEdit}
        onSaveSuccess={() => {
          showToast('Scholarship database record saved!')
          if (activeTab === 'manage-scholarships') {
            window.location.reload()
          }
        }}
      />

    </div>
  )
}
