import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Truck, ClipboardCheck } from 'lucide-react';
import { equipmentApi, inspectionsApi } from '../api';
import { dailyChecklist, weeklyChecklist, monthlyChecklist } from '../data/telehandlerChecklists';
import InspectionForm from '../components/InspectionForm';

export default function NewInspection() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedEquipment = searchParams.get('equipment');

  const [step, setStep] = useState(preselectedEquipment ? 2 : 1);
  const [equipment, setEquipment] = useState([]);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadEquipment();
  }, []);

  const loadEquipment = async () => {
    try {
      setLoading(true);
      const data = await equipmentApi.getAll();
      setEquipment(data.filter(e => e.is_active));
      
      if (preselectedEquipment) {
        const found = data.find(e => e.id === parseInt(preselectedEquipment) || e.equipment_id === preselectedEquipment);
        if (found) {
          setSelectedEquipment(found);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getChecklist = () => {
    switch (selectedType) {
      case 'daily': return dailyChecklist;
      case 'weekly': return weeklyChecklist;
      case 'monthly': return monthlyChecklist;
      default: return null;
    }
  };

  const handleSubmit = async (inspectionData) => {
    try {
      setSubmitting(true);
      await inspectionsApi.create(inspectionData);
      navigate('/inspections', { state: { success: true } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-sse-orange border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Step 1: Select Equipment
  if (step === 1) {
    return (
      <div className="max-w-4xl mx-auto animate-slide-in">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-500 hover:text-sse-navy mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <h1 className="font-display text-3xl text-sse-navy mb-2">NEW INSPECTION</h1>
        <p className="text-gray-500 mb-6">Step 1: Select equipment to inspect</p>

        {equipment.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <Truck className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h3 className="font-display text-xl text-gray-600 mb-2">No Equipment Available</h3>
            <p className="text-gray-500 mb-4">Add equipment before performing inspections</p>
            <button onClick={() => navigate('/equipment/new')} className="btn-primary">
              Add Equipment
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {equipment.map((item, index) => (
              <button
                key={item.id}
                onClick={() => {
                  setSelectedEquipment(item);
                  setStep(2);
                }}
                className="bg-white rounded-xl shadow-lg p-5 text-left hover:shadow-xl hover:border-sse-orange border-2 border-transparent transition-all animate-slide-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sse-navy to-slate-600 flex items-center justify-center">
                    <Truck className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg text-sse-navy">{item.equipment_id}</h3>
                    <p className="text-sm text-gray-500 capitalize">{item.equipment_type}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600">{item.make} {item.model}</p>
                {item.capacity_lbs && (
                  <p className="text-sm text-gray-500">{item.capacity_lbs.toLocaleString()} lb capacity</p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Step 2: Select Inspection Type
  if (step === 2) {
    return (
      <div className="max-w-4xl mx-auto animate-slide-in">
        <button 
          onClick={() => setStep(1)}
          className="flex items-center gap-2 text-gray-500 hover:text-sse-navy mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Equipment
        </button>

        <h1 className="font-display text-3xl text-sse-navy mb-2">NEW INSPECTION</h1>
        <p className="text-gray-500 mb-2">
          Step 2: Select inspection type for <strong>{selectedEquipment?.equipment_id}</strong>
        </p>
        <p className="text-sm text-gray-400 mb-6">{selectedEquipment?.make} {selectedEquipment?.model}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <InspectionTypeCard
            type="daily"
            title="Daily Inspection"
            description="Pre-shift safety checks - visual inspection, operator compartment, and operational checks"
            items={dailyChecklist.sections.flatMap(s => s.items).length}
            color="blue"
            onClick={() => {
              setSelectedType('daily');
              setStep(3);
            }}
          />
          <InspectionTypeCard
            type="weekly"
            title="Weekly Inspection"
            description="Detailed maintenance checks - lubrication, fluid systems, battery, tires, boom system"
            items={weeklyChecklist.sections.flatMap(s => s.items).length}
            color="purple"
            onClick={() => {
              setSelectedType('weekly');
              setStep(3);
            }}
          />
          <InspectionTypeCard
            type="monthly"
            title="Monthly Inspection"
            description="Comprehensive review - engine, hydraulics, steering, brakes, structural, electrical"
            items={monthlyChecklist.sections.flatMap(s => s.items).length}
            color="green"
            onClick={() => {
              setSelectedType('monthly');
              setStep(3);
            }}
          />
        </div>
      </div>
    );
  }

  // Step 3: Inspection Form
  if (step === 3) {
    const checklist = getChecklist();
    return (
      <div className="animate-slide-in">
        <button 
          onClick={() => setStep(2)}
          className="flex items-center gap-2 text-gray-500 hover:text-sse-navy mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Type Selection
        </button>

        <InspectionForm
          checklist={checklist}
          equipment={selectedEquipment}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/inspections')}
        />

        {submitting && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-8 text-center">
              <div className="w-12 h-12 border-4 border-sse-orange border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="font-medium">Submitting inspection...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="fixed bottom-4 right-4 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 shadow-lg">
            {error}
          </div>
        )}
      </div>
    );
  }
}

function InspectionTypeCard({ type, title, description, items, color, onClick }) {
  const colors = {
    blue: 'from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700',
    purple: 'from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700',
    green: 'from-green-500 to-green-600 hover:from-green-600 hover:to-green-700'
  };

  return (
    <button
      onClick={onClick}
      className="bg-white rounded-xl shadow-lg overflow-hidden text-left hover:shadow-xl transition-all group"
    >
      <div className={`bg-gradient-to-r ${colors[color]} p-6 group-hover:scale-105 transition-transform`}>
        <ClipboardCheck className="w-10 h-10 text-white mb-2" />
        <h3 className="font-display text-xl text-white">{title}</h3>
      </div>
      <div className="p-5">
        <p className="text-gray-600 text-sm mb-4">{description}</p>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">{items} checklist items</span>
          <span className="text-sse-orange font-semibold">Start →</span>
        </div>
      </div>
    </button>
  );
}
