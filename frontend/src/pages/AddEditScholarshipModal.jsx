import React, { useState, useEffect } from 'react'
import { X, Save, Shield, CheckCircle } from 'lucide-react'
import { INDIA_STATES_AND_DISTRICTS } from '../utils/indiaStates'

export default function AddEditScholarshipModal({ isOpen, onClose, scholarshipToEdit, onSaveSuccess }) {
  const [formData, setFormData] = useState({
    name: '',
    provider: '',
    provider_type: 'Government',
    category: 'General',
    description: '',
    benefit: '',
    education_level: 'Any',
    course: 'Any',
    state: 'All India',
    gender_requirement: 'Any',
    category_requirement: 'All',
    minimum_age: 16,
    maximum_age: 100,
    maximum_income: 300000,
    minimum_marks: 60,
    disability_required: false,
    sports_required: false,
    single_parent_required: false,
    defence_required: false,
    rural_required: false,
    other_conditions: '',
    required_documents: 'Class 10th & 12th Marksheet, Family Income Certificate, Aadhaar Card, Bank Passbook',
    application_start: '2026-07-01',
    application_deadline: '2026-11-30',
    official_url: 'https://scholarships.gov.in/',
    contact: 'helpdesk@officialportal.gov.in',
    status: 'active'
  })

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (scholarshipToEdit) {
      setFormData(scholarshipToEdit)
    }
  }, [scholarshipToEdit])

  if (!isOpen) return null

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'number' ? parseFloat(value) || 0 : value)
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const token = localStorage.getItem('auth_token')
      const isEdit = Boolean(scholarshipToEdit?.id)
      const url = isEdit ? `/api/admin/scholarships/${scholarshipToEdit.id}` : '/api/admin/scholarships'
      const method = isEdit ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Failed to save scholarship record.')
      }

      onSaveSuccess()
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl glass-panel p-6 sm:p-8 rounded-3xl border border-slate-700/80 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-400" />
            <h3 className="text-xl font-bold text-white">
              {scholarshipToEdit ? 'Edit Scholarship Rule Record' : 'Add New Scholarship & Rule Criteria'}
            </h3>
          </div>

          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6 text-xs">
          
          {/* Basic Overview */}
          <div className="space-y-4">
            <h4 className="font-bold text-indigo-400 uppercase tracking-wider text-[11px]">1. Basic Information</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">Scholarship Title</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Tata Capital Pankh Scholarship"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Provider / Organization</label>
                <input
                  type="text"
                  name="provider"
                  required
                  value={formData.provider}
                  onChange={handleChange}
                  placeholder="e.g. Tata Trust / Ministry of Education"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Provider Source Type</label>
                <select
                  name="provider_type"
                  value={formData.provider_type}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Government">Government (Central)</option>
                  <option value="State Government">State Government</option>
                  <option value="Corporate/CSR">Corporate / CSR</option>
                  <option value="Bank">Bank Scholarship</option>
                  <option value="NGO">NGO Scholarship</option>
                  <option value="Foundation">Foundation</option>
                  <option value="College/University">College / University</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Scholarship Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="General">General</option>
                  <option value="Merit-Based">Merit-Based</option>
                  <option value="Need-Based">Need-Based</option>
                  <option value="Women">Women Scholarship</option>
                  <option value="Disability">Disability Reserved</option>
                  <option value="Sports">Sports Scholarship</option>
                  <option value="Community-Specific">Community-Specific</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Award Benefit Amount / Description</label>
                <input
                  type="text"
                  name="benefit"
                  required
                  value={formData.benefit}
                  onChange={handleChange}
                  placeholder="e.g. ₹50,000 per annum"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">Detailed Description</label>
                <textarea
                  name="description"
                  required
                  rows={2}
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Eligibility Rule Boundaries */}
          <div className="space-y-4 pt-4 border-t border-slate-800">
            <h4 className="font-bold text-indigo-400 uppercase tracking-wider text-[11px]">2. Rule Engine Criteria Rules</h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Education Level Required</label>
                <select
                  name="education_level"
                  value={formData.education_level}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Any">Any Level</option>
                  <option value="School">School</option>
                  <option value="Undergraduate">Undergraduate</option>
                  <option value="Postgraduate">Postgraduate</option>
                  <option value="Diploma">Diploma</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Course Requirement</label>
                <select
                  name="course"
                  value={formData.course}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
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
                <label className="block text-slate-300 font-semibold mb-1">State Domicile</label>
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="All India">All India</option>
                  {Object.keys(INDIA_STATES_AND_DISTRICTS).map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Max Annual Family Income (₹)</label>
                <input
                  type="number"
                  name="maximum_income"
                  value={formData.maximum_income}
                  onChange={handleChange}
                  placeholder="0 for no limit"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Minimum Marks / CGPA (%)</label>
                <input
                  type="number"
                  step="0.1"
                  name="minimum_marks"
                  value={formData.minimum_marks}
                  onChange={handleChange}
                  placeholder="e.g. 75"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Gender Restriction</label>
                <select
                  name="gender_requirement"
                  value={formData.gender_requirement}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Any">Any Gender</option>
                  <option value="Female">Female Only</option>
                  <option value="Male">Male Only</option>
                </select>
              </div>
            </div>

            {/* Special Flags */}
            <div className="pt-2">
              <label className="block text-slate-300 font-semibold mb-2">Mandatory Special Conditions</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { name: 'disability_required', label: 'Must be Person with Disability (PwD)' },
                  { name: 'sports_required', label: 'Must have Sports Achievement' },
                  { name: 'single_parent_required', label: 'Must be Single Parent ward' },
                  { name: 'defence_required', label: 'Must be Defence Family ward' },
                  { name: 'rural_required', label: 'Must be Rural background' }
                ].map(flag => (
                  <label key={flag.name} className="flex items-center gap-2 p-2 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      name={flag.name}
                      checked={formData[flag.name]}
                      onChange={handleChange}
                      className="rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-[11px] text-slate-300">{flag.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Official URLs & Dates */}
          <div className="space-y-4 pt-4 border-t border-slate-800">
            <h4 className="font-bold text-indigo-400 uppercase tracking-wider text-[11px]">3. Official Links & Portal Contacts</h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">Official Application Portal URL (Must be official domain)</label>
                <input
                  type="url"
                  name="official_url"
                  required
                  value={formData.official_url}
                  onChange={handleChange}
                  placeholder="https://scholarships.gov.in/"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Application Start Date</label>
                <input
                  type="date"
                  name="application_start"
                  value={formData.application_start}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Application Deadline Date</label>
                <input
                  type="date"
                  name="application_deadline"
                  value={formData.application_deadline}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">Required Documents List</label>
                <input
                  type="text"
                  name="required_documents"
                  value={formData.required_documents}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 text-white font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Scholarship Record'}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}
