import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Clock, CheckCircle, ClipboardCheck, Calendar } from 'lucide-react';
import { inspectionsApi } from '../api';

export default function DueInspections() {
  const [dueInspections, setDueInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDueInspections();
  }, []);

  const loadDueInspections = async () => {
    try {
      setLoading(true);
      const data = await inspectionsApi.getDue();
      setDueInspections(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getDueItems = () => {
    return dueInspections.filter(item => item.daily_due || item.weekly_due || item.monthly_due);
  };

  const getUpToDateItems = () => {
    return dueInspections.filter(item => !item.daily_due && !item.weekly_due && !item.monthly_due);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-sse-orange border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const dueItems = getDueItems();
  const upToDateItems = getUpToDateItems();

  return (
    <div className="space-y-6 animate-slide-in">
      <div>
        <h1 className="font-display text-3xl text-sse-navy">DUE INSPECTIONS</h1>
        <p className="text-gray-500">Equipment requiring inspection attention</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SummaryCard
          icon={AlertTriangle}
          label="Overdue"
          count={dueItems.length}
          color="red"
          highlight={dueItems.length > 0}
        />
        <SummaryCard
          icon={CheckCircle}
          label="Up to Date"
          count={upToDateItems.length}
          color="green"
        />
        <SummaryCard
          icon={Clock}
          label="Total Equipment"
          count={dueInspections.length}
          color="blue"
        />
      </div>

      {/* Due Now Section */}
      {dueItems.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-red-500 to-red-600 px-6 py-4">
            <h2 className="font-display text-xl text-white flex items-center gap-2">
              <AlertTriangle className="w-6 h-6" />
              INSPECTIONS DUE NOW
            </h2>
          </div>
          <div className="p-4 space-y-3">
            {dueItems.map((item, index) => (
              <DueItemCard key={item.equipment_id} item={item} index={index} />
            ))}
          </div>
        </div>
      )}

      {/* All Caught Up Message */}
      {dueItems.length === 0 && (
        <div className="bg-white rounded-xl shadow-lg p-12 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <h3 className="font-display text-2xl text-green-600 mb-2">All Caught Up!</h3>
          <p className="text-gray-500 mb-6">All equipment inspections are current</p>
          <Link to="/inspections/new" className="btn-primary inline-flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5" />
            Perform Inspection Anyway
          </Link>
        </div>
      )}

      {/* Up to Date Section */}
      {upToDateItems.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="section-header flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            UP TO DATE EQUIPMENT
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {upToDateItems.map((item, index) => (
                <div 
                  key={item.equipment_id}
                  className="p-4 rounded-lg bg-green-50 border border-green-100 animate-slide-in"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-sse-navy">{item.equipment_id}</h4>
                      <p className="text-sm text-gray-500">{item.make} {item.model}</p>
                    </div>
                    <CheckCircle className="w-6 h-6 text-green-500" />
                  </div>
                  {item.last_daily && (
                    <p className="text-xs text-gray-400 mt-2">
                      Last daily: {new Date(item.last_daily).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ))}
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

function SummaryCard({ icon: Icon, label, count, color, highlight }) {
  const colors = {
    red: 'from-red-500 to-red-600',
    green: 'from-green-500 to-green-600',
    blue: 'from-blue-500 to-blue-600'
  };

  return (
    <div className={`bg-white rounded-xl shadow-lg p-5 ${highlight ? 'ring-2 ring-red-400 ring-offset-2' : ''}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-3xl font-display text-sse-navy">{count}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
}

function DueItemCard({ item, index }) {
  const badges = [];
  if (item.daily_due) badges.push({ label: 'Daily', color: 'bg-red-100 text-red-700', urgent: true });
  if (item.weekly_due) badges.push({ label: 'Weekly', color: 'bg-yellow-100 text-yellow-700' });
  if (item.monthly_due) badges.push({ label: 'Monthly', color: 'bg-blue-100 text-blue-700' });

  return (
    <div 
      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-red-50 border border-red-100 gap-4 animate-slide-in"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-white shadow flex items-center justify-center">
          <AlertTriangle className="w-6 h-6 text-red-500" />
        </div>
        <div>
          <h4 className="font-display text-lg text-sse-navy">{item.equipment_id}</h4>
          <p className="text-sm text-gray-600">{item.make} {item.model}</p>
          {item.last_daily && (
            <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
              <Calendar className="w-3 h-3" />
              Last inspection: {new Date(item.last_daily).toLocaleDateString()}
            </p>
          )}
        </div>
      </div>
      
      <div className="flex flex-wrap items-center gap-2 sm:gap-4">
        <div className="flex gap-2">
          {badges.map(badge => (
            <span 
              key={badge.label}
              className={`px-3 py-1 rounded-full text-xs font-semibold ${badge.color} ${badge.urgent ? 'animate-pulse' : ''}`}
            >
              {badge.label} Due
            </span>
          ))}
        </div>
        <Link
          to={`/inspections/new?equipment=${item.equipment_id}`}
          className="btn-primary text-sm py-2"
        >
          Inspect Now
        </Link>
      </div>
    </div>
  );
}
