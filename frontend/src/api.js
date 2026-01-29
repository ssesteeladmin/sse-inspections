// API Service for SSE Equipment Inspection System

const API_BASE = import.meta.env.VITE_API_URL || '';

// Equipment API
export const equipmentApi = {
  async getAll() {
    const response = await fetch(`${API_BASE}/api/equipment`);
    if (!response.ok) throw new Error('Failed to fetch equipment');
    return response.json();
  },

  async getById(id) {
    const response = await fetch(`${API_BASE}/api/equipment/${id}`);
    if (!response.ok) throw new Error('Failed to fetch equipment');
    return response.json();
  },

  async create(equipment) {
    const response = await fetch(`${API_BASE}/api/equipment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(equipment)
    });
    if (!response.ok) throw new Error('Failed to create equipment');
    return response.json();
  },

  async update(id, equipment) {
    const response = await fetch(`${API_BASE}/api/equipment/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(equipment)
    });
    if (!response.ok) throw new Error('Failed to update equipment');
    return response.json();
  },

  async delete(id) {
    const response = await fetch(`${API_BASE}/api/equipment/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to delete equipment');
    return response.json();
  }
};

// Inspections API
export const inspectionsApi = {
  async getAll() {
    const response = await fetch(`${API_BASE}/api/inspections`);
    if (!response.ok) throw new Error('Failed to fetch inspections');
    return response.json();
  },

  async getById(id) {
    const response = await fetch(`${API_BASE}/api/inspections/${id}`);
    if (!response.ok) throw new Error('Failed to fetch inspection');
    return response.json();
  },

  async getByEquipment(equipmentId) {
    const response = await fetch(`${API_BASE}/api/inspections/equipment/${equipmentId}/latest`);
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error('Failed to fetch inspection');
    }
    return response.json();
  },

  async getDue() {
    const response = await fetch(`${API_BASE}/api/inspections/due`);
    if (!response.ok) throw new Error('Failed to fetch due inspections');
    return response.json();
  },

  async create(inspection) {
    const response = await fetch(`${API_BASE}/api/inspections`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(inspection)
    });
    if (!response.ok) throw new Error('Failed to create inspection');
    return response.json();
  },

  async delete(id) {
    const response = await fetch(`${API_BASE}/api/inspections/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to delete inspection');
    return response.json();
  }
};

export default { equipmentApi, inspectionsApi };
