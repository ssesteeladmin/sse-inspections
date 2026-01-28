import React, { useState } from 'react'

// Telehandler inspection checklist items based on SSE form
const DAILY_CHECKLIST = {
  'Pre-Start Visual': [
    'Check for leaks (oil, fuel, hydraulic, coolant)',
    'Check tire condition and pressure',
    'Check lights and warning devices',
    'Check mirrors and windows',
    'Check safety decals visible and legible',
    'Check fire extinguisher present and charged',
    'Check seat belt condition',
    'Check ROPS/FOPS structure integrity',
    'Check attachment mounting pins secure',
    'Check hydraulic hoses for damage'
  ],
  'Operator Compartment': [
    'Seat adjustment and condition',
    'All controls move freely',
    'Gauges and displays working',
    'Horn operational',
    'Backup alarm working',
    'Emergency stop functional',
    'Parking brake holds',
    'Service brake response',
    'Steering response normal',
    'HVAC operational'
  ],
  'Operational Checks': [
    'Engine starts properly',
    'No unusual noises or vibrations',
    'Boom raises/lowers smoothly',
    'Boom extends/retracts smoothly',
    'Tilt function operates properly',
    'Frame leveling system works',
    'Travel forward/reverse normal',
    'All warning lights function at startup',
    'Transmission shifts smoothly',
    'Load chart visible in cab'
  ]
}

const WEEKLY_CHECKLIST = {
  'Lubrication Points': [
    'Boom pivot points greased',
    'Steering cylinder pins greased',
    'Frame level cylinder pins greased',
    'Attachment carrier pins greased',
    'Axle pivot points greased'
  ],
  'Fluid Systems': [
    'Engine oil level',
    'Hydraulic fluid level',
    'Coolant level',
    'Transmission/axle fluid level',
    'Fuel system - check for water',
    'Windshield washer fluid'
  ],
  'Battery & Electrical': [
    'Battery terminals clean and tight',
    'Battery hold-down secure',
    'Wiring harness condition',
    'All lights functional',
    'Fuse box inspection'
  ],
  'Tires & Wheels': [
    'Tire pressure all positions',
    'Tire tread depth adequate',
    'Wheel lug nuts torqued',
    'No cuts, bulges, or damage',
    'Valve stems and caps present'
  ],
  'Boom & Attachment': [
    'Boom sections - check for damage',
    'Wear pads condition',
    'Chain/cable condition (if equipped)',
    'Attachment quick-coupler condition',
    'Hydraulic cylinder condition'
  ],
  'Safety Systems': [
    'Load moment indicator calibration',
    'Outriggers/stabilizers function',
    'Emergency lowering system',
    'Overload warning system',
    'Fire suppression system (if equipped)'
  ]
}

const MONTHLY_CHECKLIST = {
  'Engine System': [
    'Air filter condition',
    'Fuel filter condition',
    'Belt condition and tension',
    'Exhaust system - leaks/damage',
    'Engine mounts condition'
  ],
  'Hydraulic System': [
    'Hydraulic filter condition',
    'Return line filter',
    'Cylinder rod condition',
    'Hose routing and protection',
    'System pressure test'
  ],
  'Steering System': [
    'Steering cylinder condition',
    'Tie rod ends play',
    'Steering response test',
    'Power steering pump',
    'Steering hoses condition'
  ],
  'Brake System': [
    'Service brake performance',
    'Parking brake performance',
    'Brake fluid level',
    'Brake lines condition',
    'Wear indicators check'
  ],
  'Structural': [
    'Frame for cracks/damage',
    'Boom structure integrity',
    'Weld inspection',
    'Counterweight secure',
    'Steps and handrails'
  ],
  'Electrical': [
    'Alternator output',
    'Starter operation',
    'Ground connections',
    'Control module connections',
    'Sensor calibration'
  ]
}

function InspectionForm({ equipment, inspectionType, onComplete, onCancel, apiUrl }) {
  const [inspectorName, setInspectorName] = useState('')
  const [hourMeter, setHourMeter] = useState('')
  const [generalComments, setGeneralComments] = useState('')
  const [overallStatus, setOverallStatus] = useState('safe')
  const [checklistItems, setChecklistItems] = useState({})
  const [itemComments, setItemComments] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  // Get the appropriate checklist based on inspection type
  const getChecklist = () => {
    switch (inspectionType) {
      case 'weekly': return WEEKLY_CHECKLIST
      case 'monthly': return MONTHLY_CHECKLIST
      default: return DAILY_CHECKLIST
    }
  }

  const checklist = getChecklist()

  const handleItemChange = (category, item, status) => {
    const key = `${category}|${item}`
    setChecklistItems(prev => ({ ...prev, [key]: status }))
  }

  const handleCommentChange = (category, item, comment) => {
    const key = `${category}|${item}`
    setItemComments(prev => ({ ...prev, [key]: comment }))
  }

  const getAllItems = () => {
    const items = []
    Object.entries(checklist).forEach(([category, categoryItems]) => {
      categoryItems.forEach(item => {
        const key = `${category}|${item}`
        items.push({
          category,
          item_name: item,
          status: checklistItems[key] || 'ok',
          comments: itemComments[key] || null
        })
      })
    })
    return items
  }

  const countByStatus = (status) => {
    return Object.values(checklistItems).filter(s => s === status).length
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!inspectorName.trim()) {
      setError('Please enter inspector name')
      return
    }

    setSubmitting(true)
    setError(null)

    const inspectionData = {
      equipment_id: equipment.id,
      inspection_type: inspectionType,
      inspection_date: new Date().toISOString().split('T')[0],
      inspector_name: inspectorName,
      hour_meter_reading: hourMeter ? parseInt(hourMeter) : null,
      overall_status: overallStatus,
      general_comments: generalComments || null,
      items: getAllItems()
    }

    try {
      const response = await fetch(`${apiUrl}/api/inspections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inspectionData)
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.detail || 'Failed to submit inspection')
      }

      onComplete()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="bg-blue-800 text-white px-6 py-4 rounded-t-lg">
        <h2 className="text-xl font-bold capitalize">
          {inspectionType} Inspection - {equipment.equipment_id}
        </h2>
        <p className="text-blue-200">
          {equipment.make} {equipment.model} | {equipment.equipment_type}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Inspector Name *
            </label>
            <input
              type="text"
              value={inspectorName}
              onChange={(e) => setInspectorName(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Hour Meter Reading
            </label>
            <input
              type="number"
              value={hourMeter}
              onChange={(e) => setHourMeter(e.target.value)}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date
            </label>
            <input
              type="text"
              value={new Date().toLocaleDateString()}
              disabled
              className="w-full border rounded px-3 py-2 bg-gray-100"
            />
          </div>
        </div>

        {/* Status Summary */}
        <div className="flex gap-4 mb-6 text-sm">
          <span className="px-3 py-1 bg-green-100 text-green-800 rounded">
            OK: {countByStatus('ok') || Object.keys(checklist).reduce((acc, cat) => acc + checklist[cat].length, 0)}
          </span>
          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded">
            Needs Attention: {countByStatus('needs_attention')}
          </span>
          <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded">
            N/A: {countByStatus('na')}
          </span>
        </div>

        {/* Checklist Sections */}
        {Object.entries(checklist).map(([category, items]) => (
          <div key={category} className="mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">
              {category}
            </h3>
            <div className="space-y-2">
              {items.map((item) => {
                const key = `${category}|${item}`
                const status = checklistItems[key] || 'ok'
                const showComment = status === 'needs_attention'
                
                return (
                  <div key={item} className="border rounded p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-gray-700 flex-1">{item}</span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleItemChange(category, item, 'ok')}
                          className={`px-3 py-1 rounded text-sm ${
                            status === 'ok'
                              ? 'bg-green-500 text-white'
                              : 'bg-gray-200 hover:bg-green-100'
                          }`}
                        >
                          OK
                        </button>
                        <button
                          type="button"
                          onClick={() => handleItemChange(category, item, 'needs_attention')}
                          className={`px-3 py-1 rounded text-sm ${
                            status === 'needs_attention'
                              ? 'bg-yellow-500 text-white'
                              : 'bg-gray-200 hover:bg-yellow-100'
                          }`}
                        >
                          Needs Attention
                        </button>
                        <button
                          type="button"
                          onClick={() => handleItemChange(category, item, 'na')}
                          className={`px-3 py-1 rounded text-sm ${
                            status === 'na'
                              ? 'bg-gray-500 text-white'
                              : 'bg-gray-200 hover:bg-gray-300'
                          }`}
                        >
                          N/A
                        </button>
                      </div>
                    </div>
                    {showComment && (
                      <input
                        type="text"
                        placeholder="Describe the issue..."
                        value={itemComments[key] || ''}
                        onChange={(e) => handleCommentChange(category, item, e.target.value)}
                        className="w-full mt-2 border rounded px-3 py-2 text-sm"
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}

        {/* Overall Status */}
        <div className="mb-6">
          <h3 className="text-lg font-bold text-gray-800 mb-3">Overall Equipment Status</h3>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="overallStatus"
                value="safe"
                checked={overallStatus === 'safe'}
                onChange={(e) => setOverallStatus(e.target.value)}
                className="w-5 h-5"
              />
              <span className="text-green-700 font-medium">SAFE TO OPERATE</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="overallStatus"
                value="out_of_service"
                checked={overallStatus === 'out_of_service'}
                onChange={(e) => setOverallStatus(e.target.value)}
                className="w-5 h-5"
              />
              <span className="text-red-700 font-medium">OUT OF SERVICE</span>
            </label>
          </div>
        </div>

        {/* General Comments */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            General Comments
          </label>
          <textarea
            value={generalComments}
            onChange={(e) => setGeneralComments(e.target.value)}
            rows={3}
            className="w-full border rounded px-3 py-2"
            placeholder="Any additional notes about this inspection..."
          />
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400"
          >
            {submitting ? 'Submitting...' : 'Submit Inspection'}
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
  )
}

export default InspectionForm
