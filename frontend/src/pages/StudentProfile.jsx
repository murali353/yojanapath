import React, { useState, useEffect } from 'react'
import { User, GraduationCap, MapPin, DollarSign, Award, Save, CheckCircle, AlertCircle, HeartHandshake } from 'lucide-react'
import { INDIA_STATES_AND_DISTRICTS } from '../utils/indiaStates'

export default function StudentProfile({ onProfileSaved, setActiveTab }) {
  const [profile, setProfile] = useState({
    age: '',
    gender: '',
    state: '',
    district: '',
    education_level: '',
    course: '',
    branch: '',
    year: '',
    category: '',
    family_income: '',
    percentage: '',
    disability: false,
    sports: false,
    single_parent: false,
    defence_family: false,
    rural_background: false,
    other_conditions: '',
    is_completed: false
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const stateOptions = Object.keys(INDIA_STATES_AND_DISTRICTS)
  const currentDistrictOptions = profile.state ? (INDIA_STATES_AND_DISTRICTS[profile.state] || []) : []

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('auth_token')
      const res = await fetch('/api/student/profile', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        const completed = Boolean(data.is_completed)
        if (!completed) {
          setProfile({
            age: '',
            gender: '',
            state: '',
            district: '',
            education_level: '',
            course: '',
            branch: '',
            year: '',
            category: '',
            family_income: '',
            percentage: '',
            disability: false,
            sports: false,
            single_parent: false,
            defence_family: false,
            rural_background: false,
            other_conditions: '',
            is_completed: false
          })
        } else {
          setProfile({
            age: data.age || '',
            gender: data.gender || '',
            state: data.state || '',
            district: data.district || '',
            education_level: data.education_level || '',
            course: data.course || '',
            branch: data.branch || '',
            year: data.year || '',
            category: data.category || '',
            family_income: data.family_income ?? '',
            percentage: data.percentage ?? '',
            disability: Boolean(data.disability),
            sports: Boolean(data.sports),
            single_parent: Boolean(data.single_parent),
            defence_family: Boolean(data.defence_family),
            rural_background: Boolean(data.rural_background),
            other_conditions: data.other_conditions || '',
            is_completed: true
          })
        }
      }
    } catch (err) {
      console.error('Error fetching profile:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    if (name === 'state') {
      setProfile(prev => ({
        ...prev,
        state: value,
        district: ''
      }))
    } else {
      setProfile(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : (type === 'number' ? (value === '' ? '' : parseFloat(value) || 0) : value)
      }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage({ type: '', text: '' })

    try {
      const token = localStorage.getItem('auth_token')
      const payload = {
        ...profile,
        age: parseInt(profile.age, 10) || 0,
        family_income: parseFloat(profile.family_income) || 0,
        percentage: parseFloat(profile.percentage) || 0
      }
      const res = await fetch('/api/student/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.detail?.[0]?.msg || errData.detail || 'Failed to update student profile.')
      }

      const updated = await res.json()
      setProfile(updated)
      setMessage({ type: 'success', text: 'Profile saved successfully! You can now check eligible scholarships.' })
      if (onProfileSaved) onProfileSaved()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        Loading student profile...
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto py-6 sm:py-8 space-y-6 sm:space-y-8 px-4 sm:px-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-6 rounded-3xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <User className="w-4 h-4" /> Student Profile Management
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Your Academic & Personal Information</h1>
          <p className="text-xs text-slate-400 mt-1">
            Fill your details accurately. The database rule engine uses this exact information to determine scholarship eligibility.
          </p>
        </div>

        {profile.is_completed && (
          <button
            onClick={() => setActiveTab('find')}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold text-xs shadow-lg shadow-emerald-600/30 hover:shadow-emerald-600/50 transition-all flex items-center gap-2 whitespace-nowrap"
          >
            Check Eligibility Now →
          </button>
        )}
      </div>

      {/* Account Profile Status Banner */}
      {profile.is_completed ? (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-3">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span><strong>Saved Profile Loaded:</strong> These are your previously saved details for this account. Any edits you make and save will update your account.</span>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex items-center gap-3">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span><strong>First Time Setup:</strong> Please enter your academic & personal details below and click <strong>"Save Profile Details"</strong>. Only your saved data will be used to check scholarship eligibility.</span>
        </div>
      )}

      {message.text && (
        <div className={`p-4 rounded-2xl border flex items-center gap-3 text-xs ${
          message.type === 'success' 
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
            : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
        }`}>
          {message.type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0 text-emerald-400" /> : <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Section 1: Demographics & Location */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <User className="w-5 h-5 text-indigo-400" />
            1. Personal Demographics & Location
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Age (Years)</label>
              <input
                type="number"
                name="age"
                required
                min="5"
                max="100"
                placeholder="e.g. 19"
                value={profile.age}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Gender</label>
              <select
                name="gender"
                required
                value={profile.gender}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="" disabled>-- Select Gender --</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Transgender">Transgender</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Category / Reservation</label>
              <select
                name="category"
                required
                value={profile.category}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="" disabled>-- Select Category --</option>
                <option value="General">General (General Merit / GM)</option>
                <option value="General (Cat-3A)">General (Cat-3A)</option>
                <option value="General (Cat-3B)">General (Cat-3B)</option>
                <option value="OBC (Cat-2A)">OBC (Cat-2A)</option>
                <option value="OBC (Cat-2B)">OBC (Cat-2B)</option>
                <option value="OBC (Cat-1)">OBC (Cat-1)</option>
                <option value="OBC">OBC (Central / Other)</option>
                <option value="SC">SC (Scheduled Caste)</option>
                <option value="ST">ST (Scheduled Tribe)</option>
                <option value="EWS">EWS (Economically Weaker Section)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">State of Domicile</label>
              <select
                name="state"
                required
                value={profile.state}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="" disabled>-- Select State --</option>
                {stateOptions.map(stateName => (
                  <option key={stateName} value={stateName}>{stateName}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">District</label>
              <select
                name="district"
                required
                disabled={!profile.state}
                value={profile.district}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
              >
                <option value="" disabled>
                  {profile.state ? '-- Select District --' : '-- Select State First --'}
                </option>
                {currentDistrictOptions.map(districtName => (
                  <option key={districtName} value={districtName}>{districtName}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Education & Academics */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <GraduationCap className="w-5 h-5 text-indigo-400" />
            2. Academic Details & Score
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Education Level</label>
              <select
                name="education_level"
                required
                value={profile.education_level}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="" disabled>-- Select Education Level --</option>
                <option value="School">School (Class 10-12)</option>
                <option value="Undergraduate">Undergraduate (UG Degree)</option>
                <option value="Postgraduate">Postgraduate (PG Degree)</option>
                <option value="Diploma">Diploma</option>
                <option value="PhD">PhD / Doctorate</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Course / Stream</label>
              <select
                name="course"
                required
                value={profile.course}
                onChange={handleChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="" disabled>-- Select Course / Stream --</option>
                <option value="Engineering">Engineering & Technology</option>
                <option value="Medical">Medical & Healthcare</option>
                <option value="Science">Pure & Applied Science</option>
                <option value="Arts">Arts & Humanities</option>
                <option value="Commerce">Commerce & Finance</option>
                <option value="Management">Management / MBA</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Branch / Specialization</label>
              <input
                type="text"
                name="branch"
                value={profile.branch}
                onChange={handleChange}
                placeholder="e.g. Computer Science"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Current Year / Semester</label>
              <input
                type="text"
                name="year"
                value={profile.year}
                onChange={handleChange}
                placeholder="e.g. 2nd Year"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Academic Percentage / CGPA (%)</label>
              <input
                type="number"
                step="0.1"
                name="percentage"
                required
                value={profile.percentage}
                onChange={handleChange}
                placeholder="e.g. 82.5"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Financial & Special Conditions */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <DollarSign className="w-5 h-5 text-indigo-400" />
            3. Family Income & Special Status Flags
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Annual Family Income (₹ INR)</label>
              <input
                type="number"
                name="family_income"
                required
                value={profile.family_income}
                onChange={handleChange}
                placeholder="e.g. 250000"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">Total combined yearly income from all family sources</p>
              <p className="text-[11px] text-amber-300/90 mt-1 font-medium">
                ⚠️ Karnataka SSP Limit: Maximum ₹1,00,000 (1 Lakh) for General & OBC (3A, 3B, 2A, 2B, GM); Maximum ₹2,50,000 for SC/ST/Cat-1.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-3">
            <label className="block text-xs font-semibold text-slate-300">Special Reservation / Eligibility Conditions</label>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { name: 'disability', label: 'Person with Disability (PwD - min 40%)' },
                { name: 'sports', label: 'State / National Sports Achievement' },
                { name: 'single_parent', label: 'Raised by Single Parent / Orphan' },
                { name: 'defence_family', label: 'Ward of Armed Forces / Defence Personnel' },
                { name: 'rural_background', label: 'Completed Schooling in Rural Area' }
              ].map(cond => (
                <label key={cond.name} className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    name={cond.name}
                    checked={profile[cond.name]}
                    onChange={handleChange}
                    className="w-4 h-4 rounded text-indigo-600 bg-slate-800 border-slate-700 focus:ring-indigo-500"
                  />
                  <span className="text-xs text-slate-200 font-medium">{cond.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Submit Action */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-emerald-600 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:scale-105 transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving Profile...' : 'Save Profile Details'}
          </button>
        </div>

      </form>
    </div>
  )
}
