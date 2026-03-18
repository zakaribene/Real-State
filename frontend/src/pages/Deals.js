import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import Table from '../components/Table';
import { useSearchParams } from 'react-router-dom';
import './ModulePage.css';

const Deals = () => {
  const [searchParams] = useSearchParams();
  const search = (searchParams.get('search') || '').trim();

  const [deals, setDeals] = useState([]);
  const [properties, setProperties] = useState([]);
  const [owners, setOwners] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingDeal, setEditingDeal] = useState(null);
  const [formData, setFormData] = useState({
    property: '',
    owner: '',
    tenant: '',
    dealType: 'Rent',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'Cash',
    status: 'Pending'
  });

  useEffect(() => {
    fetchDeals();
    fetchProperties();
    fetchOwners();
    fetchTenants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, search]);

  const fetchDeals = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/deals?page=${currentPage}&search=${encodeURIComponent(search)}`);
      setDeals(res.data.deals);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      toast.error('Failed to fetch deals');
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

  const fetchOwners = async () => {
    try {
      const res = await api.get('/api/owners?page=1');
      setOwners(res.data.owners);
    } catch (error) {
      console.error('Failed to fetch owners');
    }
  };

  const fetchTenants = async () => {
    try {
      const res = await api.get('/api/tenants?page=1');
      setTenants(res.data.tenants);
    } catch (error) {
      console.error('Failed to fetch tenants');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingDeal) {
        await api.put(`/api/deals/${editingDeal._id}`, formData);
        toast.success('Deal updated successfully');
      } else {
        await api.post('/api/deals', formData);
        toast.success('Deal created successfully');
      }
      setShowModal(false);
      setEditingDeal(null);
      setFormData({
        property: '',
        owner: '',
        tenant: '',
        dealType: 'Rent',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        paymentMethod: 'Cash',
        status: 'Pending'
      });
      fetchDeals();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (deal) => {
    setEditingDeal(deal);
    setFormData({
      property: deal.property._id || deal.property,
      owner: deal.owner._id || deal.owner,
      tenant: deal.tenant?._id || deal.tenant || '',
      dealType: deal.dealType,
      amount: deal.amount,
      date: new Date(deal.date).toISOString().split('T')[0],
      paymentMethod: deal.paymentMethod,
      status: deal.status
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this deal?')) {
      try {
        await api.delete(`/api/deals/${id}`);
        toast.success('Deal deleted successfully');
        fetchDeals();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete');
      }
    }
  };

  const columns = ['Property', 'Owner', 'Tenant', 'Deal Type', 'Amount', 'Date', 'Payment Method', 'Status', 'Actions'];

  const renderRow = (deal) => (
    <tr key={deal._id}>
      <td>{deal.property?.location || '-'}</td>
      <td>{deal.owner?.fullName || '-'}</td>
      <td>{deal.tenant?.fullName || '-'}</td>
      <td>{deal.dealType}</td>
      <td>${deal.amount.toLocaleString()}</td>
      <td>{new Date(deal.date).toLocaleDateString()}</td>
      <td>{deal.paymentMethod}</td>
      <td>
        <span className={`status-badge ${deal.status.toLowerCase()}`}>
          {deal.status}
        </span>
      </td>
      <td>
        <div className="action-buttons">
          <button onClick={() => handleEdit(deal)} className="btn-edit">
            <FaEdit /> Edit
          </button>
          <button onClick={() => handleDelete(deal._id)} className="btn-delete">
            <FaTrash /> Delete
          </button>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="module-page">
      <div className="page-header">
        <h1>Deals</h1>
        <button className="btn-primary" onClick={() => { setShowModal(true); setEditingDeal(null); setFormData({ property: '', owner: '', tenant: '', dealType: 'Rent', amount: '', date: new Date().toISOString().split('T')[0], paymentMethod: 'Cash', status: 'Pending' }); }}>
          <FaPlus /> Add Deal
        </button>
      </div>

      <Table
        columns={columns}
        data={deals}
        renderRow={renderRow}
        pagination={{ currentPage, totalPages }}
        onPageChange={setCurrentPage}
        loading={loading}
      />

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditingDeal(null); }}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <h2>{editingDeal ? 'Edit' : 'Add'} Deal</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Property *</label>
                  <select
                    value={formData.property}
                    onChange={(e) => setFormData({ ...formData, property: e.target.value })}
                    required
                  >
                    <option value="">Select Property</option>
                    {properties.map(property => (
                      <option key={property._id} value={property._id}>
                        {property.location} - ${property.price.toLocaleString()}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Owner *</label>
                  <select
                    value={formData.owner}
                    onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                    required
                  >
                    <option value="">Select Owner</option>
                    {owners.map(owner => (
                      <option key={owner._id} value={owner._id}>{owner.fullName}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Tenant</label>
                  <select
                    value={formData.tenant}
                    onChange={(e) => setFormData({ ...formData, tenant: e.target.value })}
                  >
                    <option value="">None</option>
                    {tenants.map(tenant => (
                      <option key={tenant._id} value={tenant._id}>{tenant.fullName}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Deal Type *</label>
                  <select
                    value={formData.dealType}
                    onChange={(e) => setFormData({ ...formData, dealType: e.target.value })}
                    required
                  >
                    <option value="Rent">Rent</option>
                    <option value="Sale">Sale</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Amount *</label>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label>Date *</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Payment Method *</label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    required
                  >
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    required
                  >
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => { setShowModal(false); setEditingDeal(null); }}>Cancel</button>
                <button type="submit">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Deals;
