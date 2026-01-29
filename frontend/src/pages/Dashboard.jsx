import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Truck, ClipboardCheck, AlertTriangle, CheckCircle, Clock, Plus, Activity } from 'lucide-react';
import { equipmentApi, inspectionsApi } from '../api';

export default function Dashboard() {
  const [equipment, setEquipment] = useState([]);
  const [dueInspections, setDueInspections] = useState([]);
  const [recentInspections, setRecentInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [equipmentData, dueData, inspectionsData] = await Promise.all([
        equipmentApi.getAll(),
        inspectionsApi.getDue(),
        inspectionsApi.getAll()
      ]);
      setEquipment(equipmentData);
      setDueInspections(dueData);
      setRecentInspections(inspectionsData.slice(0, 5));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    totalEquipment: equipment.length,
    activeEquipment: equipment.filter(e => e.is_active).length,
    dueNow: dueInspections.filter(d => d.daily_due || d.weekly_due || d.monthly_due).length,
    passedToday: recentInspections.filter(i => i.status === 'ok').length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-12 h-12 border-4 border-sse-orange border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-sse-navy via-slate-700 to-sse-navy rounded-2xl p-8 text-white shadow-xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="font-display text-3xl tracking-wide mb-2">EQUIPMENT INSPECTION SYSTEM</h1>
            <p className="text-gray-300">Southern Services & Equipment Inc.</p>
            <p className="text-sm text-gray-400 mt-1">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <Link to="/inspections/new" className="btn-primary flex items-center gap-2">
            <Plus className="w-5 h-5" />
            New Inspection
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Truck}
          label="Total Equipment"
          value={stats.totalEquipment}
          subtext={`${stats.activeEquipment} active`}
          color="blue"
        />
        <StatCard
          icon={AlertTriangle}
          label="Inspections Due"
          value={stats.dueNow}
          subtext="Need attention"
          color={stats.dueNow > 0 ? "yellow" : "green"}
          highlight={stats.dueNow > 0}
        />
        <StatCard
          icon={CheckCircle}
          label="Passed Today"
          value={stats.passedToday}
          subtext="All checks OK"
          color="green"
        />
        <StatCard
          icon={Activity}
          label="Total Inspections"
          value={recentInspections.length}
          subtext="This period"
          color="purple"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Due Inspections */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="section-header flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              INSPECTIONS DUE
            </span>
            <Link to="/due" className="text-sm hover:underline">View All</Link>
          </div>
          <div className="p-4">
            {dueInspections.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-400" />
                <p className="font-medium">All caught up!</p>
                <p className="text-sm">No inspections due right now</p>
              </div>
            ) : (
              <div className="space-y-3">
                {dueInspections.slice(0, 5).map(item => (
                  <DueItem key={item.equipment_id} item={item} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Inspections */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="section-header flex items-center justify-between">
            <span className="flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5" />
              RECENT INSPECTIONS
            </span>
            <Link to="/inspections" className="text-sm hover:underline">View All</Link>
          </div>
          <div className="p-4">
            {recentInspections.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <ClipboardCheck className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="font-medium">No inspections yet</p>
                <p className="text-sm">Start by adding equipment</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentInspections.map(inspection => (
                  <RecentItem key={inspection.id} inspection={inspection} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="font-display text-lg text-sse-navy mb-4">QUICK ACTIONS</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <QuickAction to="/equipment/new" icon={Plus} label="Add Equipment" color="orange" />
          <QuickAction to="/inspections/new" icon={ClipboardCheck} label="Start Inspection" color="blue" />
          <QuickAction to="/equipment" icon={Truck} label="View Fleet" color="slate" />
          <QuickAction to="/due" icon={AlertTriangle} label="Due Inspections" color="yellow" />
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          {error}
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, subtext, color, highlight }) {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    yellow: 'from-yellow-500 to-yellow-600',
    red: 'from-red-500 to-red-600',
    purple: 'from-purple-500 to-purple-600'
  };

  return (
    <div className={`bg-white rounded-xl shadow-lg overflow-hidden card-hover ${highlight ? 'ring-2 ring-yellow-400' : ''}`}>
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-500 font-medium">{label}</p>
            <p className="text-3xl font-display text-sse-navy mt-1">{value}</p>
            <p className="text-xs text-gray-400 mt-1">{subtext}</p>
          </div>
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>
    </div>
  );
}

function DueItem({ item }) {
  const badges = [];
  if (item.daily_due) badges.push({ type: 'Daily', color: 'bg-red-100 text-red-700' });
  if (item.weekly_due) badges.push({ type: 'Weekly', color: 'bg-yellow-100 text-yellow-700' });
  if (item.monthly_due) badges.push({ type: 'Monthly', color: 'bg-blue-100 text-blue-700' });

  return (
    <Link 
      to={`/inspections/new?equipment=${item.equipment_id}`}
      className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
    >
      <div>
        <p className="font-medium text-sse-navy">{item.equipment_id}</p>
        <p className="text-sm text-gray-500">{item.make} {item.model}</p>
      </div>
      <div className="flex gap-2">
        {badges.map(badge => (
          <span key={badge.type} className={`px-2 py-1 rounded-full text-xs font-semibold ${badge.color}`}>
            {badge.type}
          </span>
        ))}
      </div>
    </Link>
  );
}

function RecentItem({ inspection }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
      <div className="flex items-center gap-3">
        <div className={`w-3 h-3 rounded-full ${
          inspection.status === 'ok' ? 'bg-green-500' : 'bg-yellow-500'
        }`} />
        <div>
          <p className="font-medium text-sse-navy">
            {inspection.inspection_type.charAt(0).toUpperCase() + inspection.inspection_type.slice(1)} Inspection
          </p>
          <p className="text-sm text-gray-500">
            {new Date(inspection.inspection_date).toLocaleDateString()}
          </p>
        </div>
      </div>
      <span className={`status-badge ${inspection.status === 'ok' ? 'status-ok' : 'status-attention'}`}>
        {inspection.status === 'ok' ? 'Passed' : 'Issues'}
      </span>
    </div>
  );
}

function QuickAction({ to, icon: Icon, label, color }) {
  const colors = {
    orange: 'hover:border-sse-orange hover:bg-orange-50',
    blue: 'hover:border-blue-500 hover:bg-blue-50',
    slate: 'hover:border-slate-500 hover:bg-slate-50',
    yellow: 'hover:border-yellow-500 hover:bg-yellow-50'
  };

  return (
    <Link
      to={to}
      className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 border-gray-200 transition-all ${colors[color]}`}
    >
      <Icon className="w-8 h-8 text-gray-600 mb-2" />
      <span className="text-sm font-medium text-gray-700">{label}</span>
    </Link>
  );
}
