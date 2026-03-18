import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import Table from '../components/Table';
import { useSearchParams } from 'react-router-dom';
import './ModulePage.css';

const PropertyTypes = () => {
  const [searchParams] = useSearchParams();
  const search = (searchParams.get('search') || '').trim();

  const [propertyTypes, setPropertyTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [formData, setFormData] = useState({
    typeName: '',
    description: '',
    status: 'Active'
  });

  useEffect(() => {
    fetchPropertyTypes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, search]);

  const fetchPropertyTypes = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/property-types?page=${currentPage}&search=${encodeURIComponent(search)}`);
      setPropertyTypes(res.data.propertyTypes);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      toast.error('Failed to fetch property types');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingType) {
        await api.put(`/api/property-types/${editingType._id}`, formData);
        toast.success('Property type updated successfully');
      } else {
        await api.post('/api/property-types', formData);
        toast.success('Property type created successfully');
      }
      setShowModal(false);
      setEditingType(null);
      setFormData({ typeName: '', description: '', status: 'Active' });
      fetchPropertyTypes();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (type) => {
    setEditingType(type);
    setFormData({
      typeName: type.typeName,
      description: type.description,
      status: type.status
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this property type?')) {
      try {
        await api.delete(`/api/property-types/${id}`);
        toast.success('Property type deleted successfully');
        fetchPropertyTypes();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete');
      }
    }
  };

  const columns = ['Type ID', 'Type Name', 'Description', 'Total Properties', 'Status', 'Actions'];

  const renderRow = (type) => (
    <tr key={type._id}>
      <td>{type._id.slice(-6)}</td>
      <td>{type.typeName}</td>
      <td>{type.description || '-'}</td>
      <td>{type.totalProperties || 0}</td>
      <td>
        <span className={`status-badge ${type.status.toLowerCase()}`}>
          {type.status}
        </span>
      </td>
      <td>
        <div className="action-buttons">
          <button onClick={() => handleEdit(type)} className="btn-edit">
            <FaEdit /> Edit
          </button>
          <button onClick={() => handleDelete(type._id)} className="btn-delete">
            <FaTrash /> Delete
          </button>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="module-page">
      <div className="page-header">
        <h1>Property Types</h1>
        <button className="btn-primary" onClick={() => { setShowModal(true); setEditingType(null); setFormData({ typeName: '', description: '', status: 'Active' }); }}>
          <FaPlus /> Add Property Type
        </button>
      </div>

      <Table
        columns={columns}
        data={propertyTypes}
        renderRow={renderRow}
        pagination={{ currentPage, totalPages }}
        onPageChange={setCurrentPage}
        loading={loading}
      />

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditingType(null); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editingType ? 'Edit' : 'Add'} Property Type</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Type Name *</label>
                <input
                  type="text"
                  value={formData.typeName}
                  onChange={(e) => setFormData({ ...formData, typeName: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Status *</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  required
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => { setShowModal(false); setEditingType(null); }}>Cancel</button>
                <button type="submit">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyTypes;
