import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import EquipmentList from './pages/EquipmentList';
import EquipmentForm from './pages/EquipmentForm';
import InspectionsList from './pages/InspectionsList';
import NewInspection from './pages/NewInspection';
import DueInspections from './pages/DueInspections';

export default function App() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/equipment" element={<EquipmentList />} />
          <Route path="/equipment/new" element={<EquipmentForm />} />
          <Route path="/equipment/:id/edit" element={<EquipmentForm />} />
          <Route path="/inspections" element={<InspectionsList />} />
          <Route path="/inspections/new" element={<NewInspection />} />
          <Route path="/due" element={<DueInspections />} />
        </Routes>
      </main>
      
      {/* Footer */}
      <footer className="bg-sse-navy text-gray-400 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm">
            © {new Date().getFullYear()} Southern Services & Equipment Inc. | Equipment Inspection System v1.0
          </p>
        </div>
      </footer>
    </div>
  );
}
