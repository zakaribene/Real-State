import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import Table from '../components/Table';
import { useSearchParams } from 'react-router-dom';
import './ModulePage.css';

const Owners = () => {
  const [searchParams] = useSearchParams();
  const search = (searchParams.get('search') || '').trim();

  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingOwner, setEditingOwner] = useState(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    address: ''
  });

  useEffect(() => {
    fetchOwners();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, search]);

  const fetchOwners = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/owners?page=${currentPage}&search=${encodeURIComponent(search)}`);
      setOwners(res.data.owners);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      toast.error('Failed to fetch owners');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingOwner) {
        await api.put(`/api/owners/${editingOwner._id}`, formData);
        toast.success('Owner updated successfully');
      } else {
        await api.post('/api/owners', formData);
        toast.success('Owner created successfully');
      }
      setShowModal(false);
      setEditingOwner(null);
      setFormData({ fullName: '', email: '', phoneNumber: '', address: '' });
      fetchOwners();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (owner) => {
    setEditingOwner(owner);
    setFormData({
      fullName: owner.fullName,
      email: owner.email,
      phoneNumber: owner.phoneNumber,
      address: owner.address
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this owner?')) {
      try {
        await api.delete(`/api/owners/${id}`);
        toast.success('Owner deleted successfully');
        fetchOwners();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete');
      }
    }
  };

  const columns = ['Full Name', 'Email', 'Phone Number', 'Address', 'Total Properties', 'Date Registered', 'Actions'];

  const renderRow = (owner) => (
    <tr key={owner._id}>
      <td>{owner.fullName}</td>
      <td>{owner.email}</td>
      <td>{owner.phoneNumber}</td>
      <td>{owner.address}</td>
      <td>{owner.totalProperties || 0}</td>
      <td>{new Date(owner.createdAt).toLocaleDateString()}</td>
      <td>
        <div className="action-buttons">
          <button onClick={() => handleEdit(owner)} className="btn-edit">
            <FaEdit /> Edit
          </button>
          <button onClick={() => handleDelete(owner._id)} className="btn-delete">
            <FaTrash /> Delete
          </button>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="module-page">
      <div className="page-header">
        <h1>Owners</h1>
        <button className="btn-primary" onClick={() => { setShowModal(true); setEditingOwner(null); setFormData({ fullName: '', email: '', phoneNumber: '', address: '' }); }}>
          <FaPlus /> Add Owner
        </button>
      </div>

      <Table
        columns={columns}
        data={owners}
        renderRow={renderRow}
        pagination={{ currentPage, totalPages }}
        onPageChange={setCurrentPage}
        loading={loading}
      />

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditingOwner(null); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editingOwner ? 'Edit' : 'Add'} Owner</h2>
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
                <label>Address *</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows="3"
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => { setShowModal(false); setEditingOwner(null); }}>Cancel</button>
                <button type="submit">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Owners;
