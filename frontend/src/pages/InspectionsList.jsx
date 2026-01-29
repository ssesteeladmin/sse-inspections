import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ClipboardCheck, Calendar, User, CheckCircle, AlertTriangle, Trash2 } from 'lucide-react';
import { inspectionsApi } from '../api';

export default function InspectionsList() {
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [showDeleteModal, setShowDeleteModal] = useState(null);

  useEffect(() => {
    loadInspections();
  }, []);

  const loadInspections = async () => {
    try {
      setLoading(true);
      const data = await inspectionsApi.getAll();
      setInspections(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await inspectionsApi.delete(id);
      setInspections(inspections.filter(i => i.id !== id));
      setShowDeleteModal(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredInspections = inspections.filter(i => 
    filterType === 'all' || i.inspection_type === filterType
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-sse-orange border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display text-3xl text-sse-navy">INSPECTION RECORDS</h1>
          <p className="text-gray-500">View and manage all equipment inspections</p>
        </div>
        <Link to="/inspections/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          New Inspection
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-4">
        <div className="flex flex-wrap gap-2">
          {['all', 'daily', 'weekly', 'monthly'].map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filterType === type
                  ? 'bg-sse-navy text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {type === 'all' ? 'All' : type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filteredInspections.length === 0 ? (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <ClipboardCheck className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="font-display text-xl text-gray-600 mb-2">No Inspections Found</h3>
          <p className="text-gray-500 mb-4">Start by performing your first inspection</p>
          <Link to="/inspections/new" className="btn-primary inline-flex items-center gap-2">
            <Plus className="w-5 h-5" />
            New Inspection
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="text-left px-6 py-4 font-semibold text-gray-600">Date</th>
                  <th className="text-left px-6 py-4 font-semibold text-gray-600">Type</th>
                  <th className="text-left px-6 py-4 font-semibold text-gray-600">Inspector</th>
                  <th className="text-left px-6 py-4 font-semibold text-gray-600">Status</th>
                  <th className="text-left px-6 py-4 font-semibold text-gray-600">Hours</th>
                  <th className="text-right px-6 py-4 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInspections.map((inspection, index) => (
                  <tr key={inspection.id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {new Date(inspection.inspection_date).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        inspection.inspection_type === 'daily' ? 'bg-blue-100 text-blue-700' :
                        inspection.inspection_type === 'weekly' ? 'bg-purple-100 text-purple-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {inspection.inspection_type.charAt(0).toUpperCase() + inspection.inspection_type.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        {inspection.inspector_name || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`flex items-center gap-1 ${
                        inspection.status === 'ok' ? 'text-green-600' : 'text-yellow-600'
                      }`}>
                        {inspection.status === 'ok' 
                          ? <><CheckCircle className="w-4 h-4" /> Passed</>
                          : <><AlertTriangle className="w-4 h-4" /> Issues</>
                        }
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {inspection.hour_meter || '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setShowDeleteModal(inspection)}
                        className="p-2 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h3 className="font-display text-xl text-sse-navy mb-2">Delete Inspection?</h3>
            <p className="text-gray-600 mb-4">This action cannot be undone.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowDeleteModal(null)} className="btn-secondary">Cancel</button>
              <button 
                onClick={() => handleDelete(showDeleteModal.id)}
                className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-6 rounded-lg"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">{error}</div>
      )}
    </div>
  );
}
