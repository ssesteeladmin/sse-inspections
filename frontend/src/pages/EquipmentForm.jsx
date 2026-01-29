import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, Truck } from 'lucide-react';
import { equipmentApi } from '../api';

export default function EquipmentForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    equipment_id: '',
    equipment_type: 'telehandler',
    make: '',
    model: '',
    serial_number: '',
    capacity_lbs: '',
    is_active: true
  });

  useEffect(() => {
    if (isEdit) {
      loadEquipment();
    }
  }, [id]);

  const loadEquipment = async () => {
    try {
      setLoading(true);
      const data = await equipmentApi.getById(id);
      setFormData({
        equipment_id: data.equipment_id || '',
        equipment_type: data.equipment_type || 'telehandler',
        make: data.make || '',
        model: data.model || '',
        serial_number: data.serial_number || '',
        capacity_lbs: data.capacity_lbs || '',
        is_active: data.is_active ?? true
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.equipment_id.trim()) {
      setError('Equipment ID is required');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const payload = {
        ...formData,
        capacity_lbs: formData.capacity_lbs ? parseInt(formData.capacity_lbs) : null
      };

      if (isEdit) {
        await equipmentApi.update(id, payload);
      } else {
        await equipmentApi.create(payload);
      }

      navigate('/equipment');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-sse-orange border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto animate-slide-in">
      {/* Header */}
      <div className="mb-6">
        <button 
          onClick={() => navigate('/equipment')}
          className="flex items-center gap-2 text-gray-500 hover:text-sse-navy mb-4 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Equipment
        </button>
        <h1 className="font-display text-3xl text-sse-navy">
          {isEdit ? 'EDIT EQUIPMENT' : 'ADD NEW EQUIPMENT'}
        </h1>
        <p className="text-gray-500">
          {isEdit ? 'Update equipment information' : 'Enter details for the new equipment'}
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="section-header flex items-center gap-2">
          <Truck className="w-5 h-5" />
          EQUIPMENT DETAILS
        </div>

        <div className="p-6 space-y-6">
          {/* Equipment ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Equipment ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="equipment_id"
              value={formData.equipment_id}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g., TH-001"
              required
            />
            <p className="text-sm text-gray-500 mt-1">Unique identifier for this equipment</p>
          </div>

          {/* Equipment Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Equipment Type
            </label>
            <select
              name="equipment_type"
              value={formData.equipment_type}
              onChange={handleChange}
              className="form-input"
            >
              <option value="telehandler">Telehandler</option>
              <option value="forklift">Forklift</option>
              <option value="crane">Crane</option>
              <option value="aerial_lift">Aerial Lift</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Make & Model */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Make
              </label>
              <select
                name="make"
                value={formData.make}
                onChange={handleChange}
                className="form-input"
              >
                <option value="">Select Make</option>
                <option value="JLG">JLG</option>
                <option value="Caterpillar">Caterpillar</option>
                <option value="John Deere">John Deere</option>
                <option value="Genie">Genie</option>
                <option value="Skyjack">Skyjack</option>
                <option value="Manitou">Manitou</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Model
              </label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleChange}
                className="form-input"
                placeholder="e.g., 12K"
              />
            </div>
          </div>

          {/* Serial Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Serial Number
            </label>
            <input
              type="text"
              name="serial_number"
              value={formData.serial_number}
              onChange={handleChange}
              className="form-input font-mono"
              placeholder="Enter serial number"
            />
          </div>

          {/* Capacity */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Capacity (lbs)
            </label>
            <input
              type="number"
              name="capacity_lbs"
              value={formData.capacity_lbs}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g., 12000"
            />
          </div>

          {/* Active Status */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              name="is_active"
              id="is_active"
              checked={formData.is_active}
              onChange={handleChange}
              className="w-5 h-5 text-sse-orange focus:ring-sse-orange border-gray-300 rounded"
            />
            <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
              Equipment is active and available for use
            </label>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="bg-gray-50 px-6 py-4 flex justify-between items-center">
          <button
            type="button"
            onClick={() => navigate('/equipment')}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary flex items-center gap-2"
          >
            {saving ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                {isEdit ? 'Update Equipment' : 'Add Equipment'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
