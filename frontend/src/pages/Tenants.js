import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import Table from '../components/Table';
import { useSearchParams } from 'react-router-dom';
import './ModulePage.css';

const Tenants = () => {
  const [searchParams] = useSearchParams();
  const search = (searchParams.get('search') || '').trim();

  const [tenants, setTenants] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingTenant, setEditingTenant] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    occupation: '',
    rentedProperty: '',
    status: 'Paid'
  });

  useEffect(() => {
    fetchTenants();
    fetchProperties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, search]);

  const fetchTenants = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/tenants?page=${currentPage}&search=${encodeURIComponent(search)}`);
      setTenants(res.data.tenants);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      toast.error('Failed to fetch tenants');
    } finally {
      setLoading(false);
    }
  };

  const fetchProperties = async () => {
    try {
      const res = await api.get('/api/properties?page=1');
      setProperties(res.data.properties);
    } catch (error) {
      console.error('Failed to fetch properties');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTenant) {
        await api.put(`/api/tenants/${editingTenant._id}`, formData);
        toast.success('Tenant updated successfully');
      } else {
        await api.post('/api/tenants', formData);
        toast.success('Tenant created successfully');
      }
      setShowModal(false);
      setEditingTenant(null);
      setFormData({ fullName: '', email: '', phoneNumber: '', occupation: '', rentedProperty: '', status: 'Paid' });
      fetchTenants();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (tenant) => {
    setEditingTenant(tenant);
    setFormData({
      fullName: tenant.fullName,
      email: tenant.email,
      phoneNumber: tenant.phoneNumber,
      occupation: tenant.occupation,
      rentedProperty: tenant.rentedProperty?._id || tenant.rentedProperty || '',
      status: tenant.status
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this tenant?')) {
      try {
        await api.delete(`/api/tenants/${id}`);
        toast.success('Tenant deleted successfully');
        fetchTenants();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete');
      }
    }
  };

  const columns = ['Full Name', 'Email', 'Phone Number', 'Occupation', 'Rented Property Name', 'Status', 'Date', 'Actions'];

  const renderRow = (tenant) => (
    <tr key={tenant._id}>
      <td>{tenant.fullName}</td>
      <td>{tenant.email}</td>
      <td>{tenant.phoneNumber}</td>
      <td>{tenant.occupation}</td>
      <td>{tenant.rentedProperty?.location || '-'}</td>
      <td>
        <span className={`status-badge ${tenant.status.toLowerCase()}`}>
          {tenant.status}
        </span>
      </td>
      <td>{new Date(tenant.createdAt).toLocaleDateString()}</td>
      <td>
        <div className="action-buttons">
          <button onClick={() => handleEdit(tenant)} className="btn-edit">
            <FaEdit /> Edit
          </button>
          <button onClick={() => handleDelete(tenant._id)} className="btn-delete">
            <FaTrash /> Delete
          </button>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="module-page">
      <div className="page-header">
        <h1>Tenants</h1>
        <button className="btn-primary" onClick={() => { setShowModal(true); setEditingTenant(null); setFormData({ fullName: '', email: '', phoneNumber: '', occupation: '', rentedProperty: '', status: 'Paid' }); }}>
          <FaPlus /> Add Tenant
        </button>
      </div>

      <Table
        columns={columns}
        data={tenants}
        renderRow={renderRow}
        pagination={{ currentPage, totalPages }}
        onPageChange={setCurrentPage}
        loading={loading}
      />

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditingTenant(null); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editingTenant ? 'Edit' : 'Add'} Tenant</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="text"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Occupation *</label>
                <input
                  type="text"
                  value={formData.occupation}
                  onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Rented Property</label>
                <select
                  value={formData.rentedProperty}
                  onChange={(e) => setFormData({ ...formData, rentedProperty: e.target.value })}
                >
                  <option value="">None</option>
                  {properties.map(property => (
                    <option key={property._id} value={property._id}>
                      {property.location} - ${property.price.toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Status *</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  required
                >
                  <option value="Paid">Paid</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => { setShowModal(false); setEditingTenant(null); }}>Cancel</button>
                <button type="submit">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tenants;
