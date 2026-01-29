import { useState } from 'react';
import { Check, AlertTriangle, Minus, Save, Printer, ChevronDown, ChevronUp } from 'lucide-react';

export default function InspectionForm({ checklist, equipment, onSubmit, onCancel }) {
  const [expandedSections, setExpandedSections] = useState(
    checklist.sections.map((_, i) => i === 0) // Only first section expanded by default
  );
  const [responses, setResponses] = useState({});
  const [comments, setComments] = useState({});
  const [generalComments, setGeneralComments] = useState('');
  const [operatorName, setOperatorName] = useState('');
  const [hourMeter, setHourMeter] = useState('');
  const [shift, setShift] = useState('1st');

  const toggleSection = (index) => {
    setExpandedSections(prev => {
      const newState = [...prev];
      newState[index] = !newState[index];
      return newState;
    });
  };

  const setResponse = (itemId, value) => {
    setResponses(prev => ({ ...prev, [itemId]: value }));
  };

  const setComment = (itemId, value) => {
    setComments(prev => ({ ...prev, [itemId]: value }));
  };

  const getProgress = () => {
    const allItems = checklist.sections.flatMap(s => s.items);
    const answered = allItems.filter(item => responses[item.id]).length;
    return Math.round((answered / allItems.length) * 100);
  };

  const getIssueCount = () => {
    return Object.values(responses).filter(r => r === 'needs_attention').length;
  };

  const handleSubmit = () => {
    const allItems = checklist.sections.flatMap(s => s.items);
    const unanswered = allItems.filter(item => !responses[item.id]);
    
    if (unanswered.length > 0) {
      const confirm = window.confirm(
        `${unanswered.length} items are not checked. Submit anyway?`
      );
      if (!confirm) return;
    }

    const inspection = {
      equipment_id: equipment.id,
      inspection_type: checklist.title.toLowerCase().includes('daily') ? 'daily' 
        : checklist.title.toLowerCase().includes('weekly') ? 'weekly' : 'monthly',
      inspector_name: operatorName,
      hour_meter: parseFloat(hourMeter) || null,
      shift: shift,
      checklist_data: responses,
      comments: { ...comments, general: generalComments },
      status: getIssueCount() > 0 ? 'needs_attention' : 'ok',
      issues_found: getIssueCount()
    };

    onSubmit(inspection);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-6">
        <div className="bg-gradient-to-r from-sse-navy to-slate-700 px-6 py-4">
          <h2 className="font-display text-2xl text-white tracking-wide">{checklist.title}</h2>
          <p className="text-gray-300 text-sm">{checklist.subtitle}</p>
        </div>
        
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Equipment</label>
            <div className="font-semibold text-sse-navy">
              {equipment.equipment_id} - {equipment.make} {equipment.model}
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Operator/Inspector</label>
            <input
              type="text"
              value={operatorName}
              onChange={(e) => setOperatorName(e.target.value)}
              className="form-input"
              placeholder="Enter name"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Hour Meter</label>
            <input
              type="number"
              value={hourMeter}
              onChange={(e) => setHourMeter(e.target.value)}
              className="form-input"
              placeholder="Hours"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Shift</label>
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value)}
              className="form-input"
            >
              <option value="1st">1st Shift</option>
              <option value="2nd">2nd Shift</option>
              <option value="3rd">3rd Shift</option>
            </select>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="px-6 pb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Progress</span>
            <span className="text-sm font-semibold text-sse-navy">{getProgress()}% Complete</span>
          </div>
          <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-sse-orange to-orange-400 transition-all duration-500"
              style={{ width: `${getProgress()}%` }}
            />
          </div>
          {getIssueCount() > 0 && (
            <div className="mt-2 flex items-center gap-2 text-yellow-600">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm font-medium">{getIssueCount()} item(s) need attention</span>
            </div>
          )}
        </div>
      </div>

      {/* Inspection Sections */}
      {checklist.sections.map((section, sectionIndex) => (
        <div key={section.name} className="bg-white rounded-xl shadow-lg overflow-hidden mb-4 animate-slide-in" style={{ animationDelay: `${sectionIndex * 50}ms` }}>
          <button
            onClick={() => toggleSection(sectionIndex)}
            className="w-full section-header flex items-center justify-between"
          >
            <span>{section.name}</span>
            <div className="flex items-center gap-3">
              <span className="text-sm opacity-75">
                {section.items.filter(item => responses[item.id]).length}/{section.items.length}
              </span>
              {expandedSections[sectionIndex] ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </div>
          </button>

          {expandedSections[sectionIndex] && (
            <div className="p-4">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b">
                    <th className="pb-2 font-medium">Inspection Item</th>
                    <th className="pb-2 font-medium text-center w-16">OK</th>
                    <th className="pb-2 font-medium text-center w-16">NEEDS ATTN</th>
                    <th className="pb-2 font-medium text-center w-16">N/A</th>
                    <th className="pb-2 font-medium w-48 hidden md:table-cell">Comments</th>
                  </tr>
                </thead>
                <tbody>
                  {section.items.map((item, itemIndex) => (
                    <tr 
                      key={item.id} 
                      className={`border-b last:border-0 ${
                        responses[item.id] === 'needs_attention' ? 'bg-yellow-50' : ''
                      }`}
                    >
                      <td className="py-3 pr-4">
                        <span className={responses[item.id] === 'needs_attention' ? 'text-yellow-700 font-medium' : ''}>
                          {item.label}
                        </span>
                      </td>
                      <td className="py-3 text-center">
                        <button
                          onClick={() => setResponse(item.id, 'ok')}
                          className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-all ${
                            responses[item.id] === 'ok'
                              ? 'bg-green-500 border-green-500 text-white'
                              : 'border-gray-300 hover:border-green-400'
                          }`}
                        >
                          {responses[item.id] === 'ok' && <Check className="w-5 h-5" />}
                        </button>
                      </td>
                      <td className="py-3 text-center">
                        <button
                          onClick={() => setResponse(item.id, 'needs_attention')}
                          className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-all ${
                            responses[item.id] === 'needs_attention'
                              ? 'bg-yellow-500 border-yellow-500 text-white'
                              : 'border-gray-300 hover:border-yellow-400'
                          }`}
                        >
                          {responses[item.id] === 'needs_attention' && <AlertTriangle className="w-5 h-5" />}
                        </button>
                      </td>
                      <td className="py-3 text-center">
                        <button
                          onClick={() => setResponse(item.id, 'na')}
                          className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-all ${
                            responses[item.id] === 'na'
                              ? 'bg-gray-400 border-gray-400 text-white'
                              : 'border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          {responses[item.id] === 'na' && <Minus className="w-5 h-5" />}
                        </button>
                      </td>
                      <td className="py-3 hidden md:table-cell">
                        <input
                          type="text"
                          value={comments[item.id] || ''}
                          onChange={(e) => setComment(item.id, e.target.value)}
                          className="w-full px-2 py-1 text-sm border border-gray-200 rounded focus:ring-1 focus:ring-sse-orange focus:border-sse-orange"
                          placeholder="Add note..."
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}

      {/* General Comments */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-6">
        <div className="section-header">GENERAL COMMENTS / ISSUES FOUND</div>
        <div className="p-4">
          <textarea
            value={generalComments}
            onChange={(e) => setGeneralComments(e.target.value)}
            rows={4}
            className="form-input resize-none"
            placeholder="Enter any additional comments, issues found, or work orders created..."
          />
        </div>
      </div>

      {/* Status Selection */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-6">
        <div className="section-header">EQUIPMENT STATUS</div>
        <div className="p-6 flex flex-wrap gap-4">
          <label className={`flex-1 min-w-[200px] p-4 rounded-xl border-2 cursor-pointer transition-all ${
            getIssueCount() === 0 ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-green-300'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                getIssueCount() === 0 ? 'border-green-500 bg-green-500' : 'border-gray-300'
              }`}>
                {getIssueCount() === 0 && <Check className="w-4 h-4 text-white" />}
              </div>
              <div>
                <div className="font-semibold text-green-700">SAFE TO OPERATE</div>
                <div className="text-sm text-gray-500">All checks passed</div>
              </div>
            </div>
          </label>

          <label className={`flex-1 min-w-[200px] p-4 rounded-xl border-2 cursor-pointer transition-all ${
            getIssueCount() > 0 ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-red-300'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                getIssueCount() > 0 ? 'border-red-500 bg-red-500' : 'border-gray-300'
              }`}>
                {getIssueCount() > 0 && <AlertTriangle className="w-4 h-4 text-white" />}
              </div>
              <div>
                <div className="font-semibold text-red-700">OUT OF SERVICE</div>
                <div className="text-sm text-gray-500">{getIssueCount()} issue(s) require attention</div>
              </div>
            </div>
          </label>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4 justify-between items-center no-print">
        <button onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        
        <div className="flex gap-3">
          <button onClick={handlePrint} className="btn-secondary flex items-center gap-2">
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button onClick={handleSubmit} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" />
            Submit Inspection
          </button>
        </div>
      </div>

      {/* Safety Warning */}
      <div className="mt-6 p-4 bg-yellow-50 border-2 border-yellow-300 rounded-xl">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-yellow-600 flex-shrink-0" />
          <p className="text-yellow-800 font-semibold">
            ⚠ DO NOT OPERATE EQUIPMENT WITH SAFETY DEFECTS — REPORT IMMEDIATELY
          </p>
        </div>
      </div>
    </div>
  );
}
