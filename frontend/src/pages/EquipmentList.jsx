import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Truck, Search, Filter, CheckCircle, XCircle } from 'lucide-react';
import { equipmentApi } from '../api';

export default function EquipmentList() {
  const navigate = useNavigate();
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showDeleteModal, setShowDeleteModal] = useState(null);

  useEffect(() => {
    loadEquipment();
  }, []);

  const loadEquipment = async () => {
    try {
      setLoading(true);
      const data = await equipmentApi.getAll();
      setEquipment(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await equipmentApi.delete(id);
      setEquipment(equipment.filter(e => e.id !== id));
      setShowDeleteModal(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredEquipment = equipment.filter(item => {
    const matchesSearch = 
      item.equipment_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.make?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.model?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterType === 'all' || item.equipment_type === filterType;
    
    return matchesSearch && matchesFilter;
  });

  const equipmentTypes = [...new Set(equipment.map(e => e.equipment_type))];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-sse-orange border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display text-3xl text-sse-navy">EQUIPMENT FLEET</h1>
          <p className="text-gray-500">Manage your equipment inventory</p>
        </div>
        <Link to="/equipment/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Add Equipment
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-lg p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search equipment..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="form-input"
            >
              <option value="all">All Types</option>
              {equipmentTypes.map(type => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Equipment Grid */}
      {filteredEquipment.length === 0 ? (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <Truck className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="font-display text-xl text-gray-600 mb-2">No Equipment Found</h3>
          <p className="text-gray-500 mb-4">
            {searchTerm || filterType !== 'all' 
              ? 'Try adjusting your search or filters'
              : 'Get started by adding your first piece of equipment'}
          </p>
          {!searchTerm && filterType === 'all' && (
            <Link to="/equipment/new" className="btn-primary inline-flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Add Equipment
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEquipment.map((item, index) => (
            <EquipmentCard
              key={item.id}
              item={item}
              index={index}
              onEdit={() => navigate(`/equipment/${item.id}/edit`)}
              onDelete={() => setShowDeleteModal(item)}
              onInspect={() => navigate(`/inspections/new?equipment=${item.id}`)}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-slide-in">
            <h3 className="font-display text-xl text-sse-navy mb-2">Delete Equipment?</h3>
            <p className="text-gray-600 mb-4">
              Are you sure you want to delete <strong>{showDeleteModal.equipment_id}</strong>? 
              This will also remove all associated inspection records.
            </p>
            <div className="flex gap-3 justify-end">
              <button 
                onClick={() => setShowDeleteModal(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={() => handleDelete(showDeleteModal.id)}
                className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-6 rounded-lg transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      )}
    </div>
  );
}

function EquipmentCard({ item, index, onEdit, onDelete, onInspect }) {
  return (
    <div 
      className="bg-white rounded-xl shadow-lg overflow-hidden card-hover animate-slide-in"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sse-navy to-slate-600 flex items-center justify-center">
              <Truck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-display text-lg text-sse-navy">{item.equipment_id}</h3>
              <p className="text-sm text-gray-500 capitalize">{item.equipment_type}</p>
            </div>
          </div>
          <span className={`flex items-center gap-1 text-sm ${item.is_active ? 'text-green-600' : 'text-gray-400'}`}>
            {item.is_active ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            {item.is_active ? 'Active' : 'Inactive'}
          </span>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Make/Model</span>
            <span className="font-medium">{item.make} {item.model}</span>
          </div>
          {item.capacity_lbs && (
            <div className="flex justify-between">
              <span className="text-gray-500">Capacity</span>
              <span className="font-medium">{item.capacity_lbs.toLocaleString()} lbs</span>
            </div>
          )}
          {item.serial_number && (
            <div className="flex justify-between">
              <span className="text-gray-500">Serial #</span>
              <span className="font-medium font-mono text-xs">{item.serial_number}</span>
            </div>
          )}
        </div>

        <div className="mt-4 pt-4 border-t flex gap-2">
          <button
            onClick={onInspect}
            className="flex-1 btn-primary text-sm py-2"
          >
            Inspect
          </button>
          <button
            onClick={onEdit}
            className="p-2 text-gray-500 hover:text-sse-navy hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Edit className="w-5 h-5" />
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
