import React, { useState, useEffect } from 'react'

function EquipmentList({ equipment, onStartInspection, apiUrl }) {
  const [dueInspections, setDueInspections] = useState([])

  useEffect(() => {
    fetchDueInspections()
  }, [])

  const fetchDueInspections = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/inspections/due`)
      if (response.ok) {
        const data = await response.json()
        setDueInspections(data.due_inspections)
      }
    } catch (err) {
      console.error('Failed to fetch due inspections:', err)
    }
  }

  const getInspectionStatus = (equipmentId, type) => {
    const due = dueInspections.find(
      d => d.equipment_id === equipmentId && d.inspection_type === type
    )
    return due ? due.status : 'current'
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'overdue': return 'bg-red-500'
      case 'never_inspected': return 'bg-yellow-500'
      default: return 'bg-green-500'
    }
  }

  if (equipment.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow">
        <h2 className="text-xl text-gray-600">No equipment registered</h2>
        <p className="text-gray-500 mt-2">Add equipment to start inspections</p>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Equipment Dashboard</h2>
      
      {/* Due Inspections Alert */}
      {dueInspections.length > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                <strong>{dueInspections.length} inspection(s) due or overdue</strong>
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {equipment.map((equip) => (
          <div key={equip.id} className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="bg-blue-800 text-white px-4 py-3">
              <h3 className="text-lg font-bold">{equip.equipment_id}</h3>
              <p className="text-blue-200 text-sm capitalize">{equip.equipment_type}</p>
            </div>
            
            <div className="p-4">
              <div className="text-sm text-gray-600 mb-4">
                {equip.make && <p><strong>Make:</strong> {equip.make}</p>}
                {equip.model && <p><strong>Model:</strong> {equip.model}</p>}
                {equip.capacity_lbs && <p><strong>Capacity:</strong> {equip.capacity_lbs.toLocaleString()} lbs</p>}
              </div>

              {/* Inspection Buttons */}
              <div className="space-y-2">
                {['daily', 'weekly', 'monthly'].map((type) => {
                  const status = getInspectionStatus(equip.equipment_id, type)
                  return (
                    <button
                      key={type}
                      onClick={() => onStartInspection(equip, type)}
                      className="w-full flex items-center justify-between px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded border"
                    >
                      <span className="capitalize font-medium">{type} Inspection</span>
                      <span className={`w-3 h-3 rounded-full ${getStatusColor(status)}`}></span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default EquipmentList
