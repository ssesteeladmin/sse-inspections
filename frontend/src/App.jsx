import React, { useState, useEffect } from 'react'
import EquipmentList from './components/EquipmentList'
import InspectionForm from './components/InspectionForm'
import InspectionHistory from './components/InspectionHistory'
import AddEquipment from './components/AddEquipment'

// API base URL - will be set by environment variable in production
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function App() {
  const [currentView, setCurrentView] = useState('dashboard')
  const [equipment, setEquipment] = useState([])
  const [selectedEquipment, setSelectedEquipment] = useState(null)
  const [inspectionType, setInspectionType] = useState('daily')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch equipment on load
  useEffect(() => {
    fetchEquipment()
  }, [])

  const fetchEquipment = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_URL}/api/equipment?is_active=true`)
      if (!response.ok) throw new Error('Failed to fetch equipment')
      const data = await response.json()
      setEquipment(data.equipment)
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const startInspection = (equip, type) => {
    setSelectedEquipment(equip)
    setInspectionType(type)
    setCurrentView('inspection')
  }

  const handleInspectionComplete = () => {
    setCurrentView('dashboard')
    setSelectedEquipment(null)
  }

  const handleEquipmentAdded = () => {
    fetchEquipment()
    setCurrentView('dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-blue-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">SSE Equipment Inspections</h1>
            <nav className="space-x-4">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`px-4 py-2 rounded ${currentView === 'dashboard' ? 'bg-blue-600' : 'hover:bg-blue-700'}`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setCurrentView('history')}
                className={`px-4 py-2 rounded ${currentView === 'history' ? 'bg-blue-600' : 'hover:bg-blue-700'}`}
              >
                History
              </button>
              <button
                onClick={() => setCurrentView('addEquipment')}
                className={`px-4 py-2 rounded ${currentView === 'addEquipment' ? 'bg-blue-600' : 'hover:bg-blue-700'}`}
              >
                + Add Equipment
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {loading && currentView === 'dashboard' ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-800 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading equipment...</p>
          </div>
        ) : (
          <>
            {currentView === 'dashboard' && (
              <EquipmentList
                equipment={equipment}
                onStartInspection={startInspection}
                apiUrl={API_URL}
              />
            )}

            {currentView === 'inspection' && selectedEquipment && (
              <InspectionForm
                equipment={selectedEquipment}
                inspectionType={inspectionType}
                onComplete={handleInspectionComplete}
                onCancel={() => setCurrentView('dashboard')}
                apiUrl={API_URL}
              />
            )}

            {currentView === 'history' && (
              <InspectionHistory
                equipment={equipment}
                apiUrl={API_URL}
              />
            )}

            {currentView === 'addEquipment' && (
              <AddEquipment
                onComplete={handleEquipmentAdded}
                onCancel={() => setCurrentView('dashboard')}
                apiUrl={API_URL}
              />
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default App
