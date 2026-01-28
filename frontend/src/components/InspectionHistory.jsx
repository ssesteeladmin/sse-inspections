import React, { useState, useEffect } from 'react'

function InspectionHistory({ equipment, apiUrl }) {
  const [inspections, setInspections] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedInspection, setSelectedInspection] = useState(null)
  const [filters, setFilters] = useState({
    equipment_id: '',
    inspection_type: '',
    start_date: '',
    end_date: ''
  })

  useEffect(() => {
    fetchInspections()
  }, [])

  const fetchInspections = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (filters.equipment_id) params.append('equipment_id', filters.equipment_id)
      if (filters.inspection_type) params.append('inspection_type', filters.inspection_type)
      if (filters.start_date) params.append('start_date', filters.start_date)
      if (filters.end_date) params.append('end_date', filters.end_date)
      
      const response = await fetch(`${apiUrl}/api/inspections?${params}`)
      if (response.ok) {
        const data = await response.json()
        setInspections(data.inspections)
      }
    } catch (err) {
      console.error('Failed to fetch inspections:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }))
  }

  const applyFilters = () => {
    fetchInspections()
  }

  const viewDetails = async (inspectionId) => {
    try {
      const response = await fetch(`${apiUrl}/api/inspections/${inspectionId}`)
      if (response.ok) {
        const data = await response.json()
        setSelectedInspection(data)
      }
    } catch (err) {
      console.error('Failed to fetch inspection details:', err)
    }
  }

  const closeDetails = () => {
    setSelectedInspection(null)
  }

  const getStatusBadge = (status) => {
    if (status === 'safe') {
      return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">Safe</span>
    }
    return <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-sm">Out of Service</span>
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Inspection History</h2>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Equipment</label>
            <select
              value={filters.equipment_id}
              onChange={(e) => handleFilterChange('equipment_id', e.target.value)}
              className="w-full border rounded px-3 py-2"
            >
              <option value="">All Equipment</option>
              {equipment.map(eq => (
                <option key={eq.id} value={eq.id}>{eq.equipment_id}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select
              value={filters.inspection_type}
              onChange={(e) => handleFilterChange('inspection_type', e.target.value)}
              className="w-full border rounded px-3 py-2"
            >
              <option value="">All Types</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
            <input
              type="date"
              value={filters.start_date}
              onChange={(e) => handleFilterChange('start_date', e.target.value)}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
            <input
              type="date"
              value={filters.end_date}
              onChange={(e) => handleFilterChange('end_date', e.target.value)}
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={applyFilters}
              className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>

      {/* Inspections Table */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-800 mx-auto"></div>
        </div>
      ) : inspections.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <p className="text-gray-600">No inspections found</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Equipment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Inspector</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {inspections.map((insp) => (
                <tr key={insp.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {new Date(insp.inspection_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {insp.equipment?.equipment_id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm capitalize">
                    {insp.inspection_type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {insp.inspector_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(insp.overall_status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => viewDetails(insp.id)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Details Modal */}
      {selectedInspection && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto m-4">
            <div className="bg-blue-800 text-white px-6 py-4 rounded-t-lg flex justify-between items-center">
              <h3 className="text-lg font-bold">
                Inspection Details - {selectedInspection.equipment?.equipment_id}
              </h3>
              <button onClick={closeDetails} className="text-white hover:text-gray-200">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-6">
              {/* Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div>
                  <p className="text-sm text-gray-500">Date</p>
                  <p className="font-medium">{new Date(selectedInspection.inspection_date).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Type</p>
                  <p className="font-medium capitalize">{selectedInspection.inspection_type}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Inspector</p>
                  <p className="font-medium">{selectedInspection.inspector_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  {getStatusBadge(selectedInspection.overall_status)}
                </div>
              </div>

              {selectedInspection.hour_meter_reading && (
                <p className="text-sm mb-4">
                  <strong>Hour Meter:</strong> {selectedInspection.hour_meter_reading}
                </p>
              )}

              {selectedInspection.general_comments && (
                <div className="mb-6 p-4 bg-gray-50 rounded">
                  <p className="text-sm text-gray-500 mb-1">General Comments</p>
                  <p>{selectedInspection.general_comments}</p>
                </div>
              )}

              {/* Checklist Items */}
              <h4 className="font-bold mb-3">Checklist Items</h4>
              {selectedInspection.items && selectedInspection.items.length > 0 ? (
                <div className="space-y-2">
                  {/* Group by category */}
                  {Object.entries(
                    selectedInspection.items.reduce((acc, item) => {
                      if (!acc[item.category]) acc[item.category] = []
                      acc[item.category].push(item)
                      return acc
                    }, {})
                  ).map(([category, items]) => (
                    <div key={category} className="border rounded">
                      <div className="bg-gray-100 px-4 py-2 font-medium">{category}</div>
                      <div className="divide-y">
                        {items.map((item, idx) => (
                          <div key={idx} className="px-4 py-2 flex justify-between items-center">
                            <span className="text-sm">{item.item_name}</span>
                            <span className={`px-2 py-1 rounded text-xs ${
                              item.status === 'ok' ? 'bg-green-100 text-green-800' :
                              item.status === 'needs_attention' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {item.status === 'ok' ? 'OK' : 
                               item.status === 'needs_attention' ? 'Needs Attention' : 'N/A'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No checklist items recorded</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default InspectionHistory
