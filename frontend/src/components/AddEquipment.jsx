import React, { useState } from 'react'

function AddEquipment({ onComplete, onCancel, apiUrl }) {
  const [formData, setFormData] = useState({
    equipment_id: '',
    equipment_type: 'telehandler',
    make: '',
    model: '',
    serial_number: '',
    capacity_lbs: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.equipment_id.trim()) {
      setError('Equipment ID is required')
      return
    }

    setSubmitting(true)
    setError(null)

    const submitData = {
      ...formData,
      capacity_lbs: formData.capacity_lbs ? parseInt(formData.capacity_lbs) : null
    }

    try {
      const response = await fetch(`${apiUrl}/api/equipment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData)
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.detail || 'Failed to add equipment')
      }

      onComplete()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg">
        <div className="bg-blue-800 text-white px-6 py-4 rounded-t-lg">
          <h2 className="text-xl font-bold">Add New Equipment</h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Equipment ID * <span className="text-gray-500">(e.g., TH-001)</span>
              </label>
              <input
                type="text"
                value={formData.equipment_id}
                onChange={(e) => handleChange('equipment_id', e.target.value)}
                className="w-full border rounded px-3 py-2"
                placeholder="TH-001"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Equipment Type *
              </label>
              <select
                value={formData.equipment_type}
                onChange={(e) => handleChange('equipment_type', e.target.value)}
                className="w-full border rounded px-3 py-2"
              >
                <option value="telehandler">Telehandler</option>
                <option value="forklift">Forklift</option>
                <option value="crane">Crane</option>
                <option value="scissor_lift">Scissor Lift</option>
                <option value="boom_lift">Boom Lift</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Make
                </label>
                <input
                  type="text"
                  value={formData.make}
                  onChange={(e) => handleChange('make', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="JLG"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Model
                </label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) => handleChange('model', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="12K"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Serial Number
                </label>
                <input
                  type="text"
                  value={formData.serial_number}
                  onChange={(e) => handleChange('serial_number', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Capacity (lbs)
                </label>
                <input
                  type="number"
                  value={formData.capacity_lbs}
                  onChange={(e) => handleChange('capacity_lbs', e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="12000"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-6">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400"
            >
              {submitting ? 'Adding...' : 'Add Equipment'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddEquipment
