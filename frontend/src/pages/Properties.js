import React, { useState, useEffect, useMemo, useRef } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { FaEdit, FaTrash, FaPlus, FaEye, FaMapMarkerAlt, FaHome, FaUserCircle, FaTag, FaMoneyBillWave, FaTimes } from 'react-icons/fa';
import Table from '../components/Table';
import { useSearchParams } from 'react-router-dom';
import './ModulePage.css';

const Properties = () => {
  const [searchParams] = useSearchParams();
  const search = (searchParams.get('search') || '').trim();
  const prevSearchRef = useRef(search);

  const [properties, setProperties] = useState([]);
  const [propertyTypes, setPropertyTypes] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingProperty, setViewingProperty] = useState(null);
  const [editingProperty, setEditingProperty] = useState(null);
  const [formData, setFormData] = useState({
    propertyType: '',
    status: 'Available',
    location: '',
    price: '',
    owner: '',
    description: ''
  });
  const [images, setImages] = useState([]);

  useEffect(() => {
    // If search changes, reset pagination to page 1 before fetching.
    if (prevSearchRef.current !== search) {
      prevSearchRef.current = search;
      if (currentPage !== 1) {
        setCurrentPage(1);
        return;
      }
    }

    fetchProperties();
    fetchPropertyTypes();
    fetchOwners();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, search]);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/api/properties?page=${currentPage}&search=${encodeURIComponent(search)}`);
      setProperties(res.data.properties);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      toast.error('Failed to fetch properties');
    } finally {
      setLoading(false);
    }
  };

  const fetchPropertyTypes = async () => {
    try {
      const res = await api.get('/api/property-types?page=1');
      setPropertyTypes(res.data.propertyTypes);
    } catch (error) {
      console.error('Failed to fetch property types');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = new FormData();
      Object.keys(formData).forEach(key => {
        submitData.append(key, formData[key]);
      });
      images.forEach((file, index) => {
        submitData.append('images', file);
      });

      if (editingProperty) {
        await api.put(`/api/properties/${editingProperty._id}`, submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Property updated successfully');
      } else {
        await api.post('/api/properties', submitData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Property created successfully');
      }
      setShowModal(false);
      setEditingProperty(null);
      setFormData({ propertyType: '', status: 'Available', location: '', price: '', owner: '', description: '' });
      setImages([]);
      fetchProperties();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const selectedImagePreviews = useMemo(() => {
    if (!images || images.length === 0) return [];
    return images.map((file) => URL.createObjectURL(file));
  }, [images]);

  useEffect(() => {
    return () => {
      selectedImagePreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedImagePreviews]);

  const handleEdit = (property) => {
    setEditingProperty(property);
    setFormData({
      propertyType: property.propertyType._id || property.propertyType,
      status: property.status,
      location: property.location,
      price: property.price,
      owner: property.owner._id || property.owner,
      description: property.description || ''
    });
    setImages([]);
    setShowModal(true);
  };

  const handleView = async (id) => {
    try {
      const res = await api.get(`/api/properties/${id}`);
      setViewingProperty(res.data);
      setShowViewModal(true);
    } catch (error) {
      toast.error('Failed to fetch property details');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this property?')) {
      try {
        await api.delete(`/api/properties/${id}`);
        toast.success('Property deleted successfully');
        fetchProperties();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete');
      }
    }
  };

  const columns = ['Image', 'Type Name', 'Status', 'Location', 'Price', 'Owner', 'Actions'];

  const renderRow = (property) => (
    <tr key={property._id}>
      <td>
        {property.images && property.images.length > 0 ? (
          <img
            src={`http://localhost:5000${property.images[0]}?v=${encodeURIComponent(new Date(property.updatedAt || property.createdAt || Date.now()).getTime())}`}
            alt="Property"
            className="property-thumbnail"
          />
        ) : (
          <div className="no-image">No Image</div>
        )}
      </td>
      <td>{property.propertyType?.typeName || '-'}</td>
      <td>
        <span className={`status-badge ${property.status.toLowerCase()}`}>
          {property.status}
        </span>
      </td>
      <td>{property.location}</td>
      <td>${property.price.toLocaleString()}</td>
      <td>{property.owner?.fullName || '-'}</td>
      <td>
        <div className="action-buttons">
          <button onClick={() => handleView(property._id)} className="btn-view">
            <FaEye /> View
          </button>
          <button onClick={() => handleEdit(property)} className="btn-edit">
            <FaEdit /> Edit
          </button>
          <button onClick={() => handleDelete(property._id)} className="btn-delete">
            <FaTrash /> Delete
          </button>
        </div>
      </td>
    </tr>
  );

  return (
    <div className="module-page">
      <div className="page-header">
        <h1>Properties</h1>
        <button className="btn-primary" onClick={() => { setShowModal(true); setEditingProperty(null); setFormData({ propertyType: '', status: 'Available', location: '', price: '', owner: '', description: '' }); setImages([]); }}>
          <FaPlus /> Add Property
        </button>
      </div>

      <Table
        columns={columns}
        data={properties}
        renderRow={renderRow}
        pagination={{ currentPage, totalPages }}
        onPageChange={setCurrentPage}
        loading={loading}
      />

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditingProperty(null); }}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <h2>{editingProperty ? 'Edit' : 'Add'} Property</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Property Type *</label>
                  <select
                    value={formData.propertyType}
                    onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                    required
                  >
                    <option value="">Select Type</option>
                    {propertyTypes.map(type => (
                      <option key={type._id} value={type._id}>{type.typeName}</option>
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
                    <option value="Available">Available</option>
                    <option value="Rented">Rented</option>
                    <option value="Sold">Sold</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Location *</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price *</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                    min="0"
                  />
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
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Images {editingProperty ? '(upload to replace existing images)' : ''}</label>
                {editingProperty?.images?.length > 0 && images.length === 0 && (
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 8 }}>Current images</div>
                    <div className="view-images">
                      {editingProperty.images.map((img, idx) => (
                        <img
                          key={`${editingProperty._id}-current-${idx}`}
                          src={`http://localhost:5000${img}?v=${encodeURIComponent(new Date(editingProperty.updatedAt || Date.now()).getTime())}`}
                          alt={`Current ${idx + 1}`}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {selectedImagePreviews.length > 0 && (
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 8 }}>New images (will replace)</div>
                    <div className="view-images">
                      {selectedImagePreviews.map((src, idx) => (
                        <img key={`new-${idx}`} src={src} alt={`New ${idx + 1}`} />
                      ))}
                    </div>
                  </div>
                )}
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => setImages(Array.from(e.target.files))}
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => { setShowModal(false); setEditingProperty(null); }}>Cancel</button>
                <button type="submit">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showViewModal && viewingProperty && (
        <div className="modal-overlay view-overlay" onClick={() => setShowViewModal(false)}>
          <div className="modal-content property-view-modal" onClick={(e) => e.stopPropagation()}>
            <button className="view-close-btn" onClick={() => setShowViewModal(false)}>
              <FaTimes />
            </button>
            <div className="property-view-hero">
              {viewingProperty.images && viewingProperty.images.length > 0 ? (
                <>
                  <div className="hero-main-image">
                    <img
                      src={`http://localhost:5000${viewingProperty.images[0]}?v=${encodeURIComponent(new Date(viewingProperty.updatedAt || Date.now()).getTime())}`}
                      alt="Primary Property View"
                    />
                    <div className="hero-price-tag">
                      ${viewingProperty.price.toLocaleString()}
                    </div>
                  </div>
                  {viewingProperty.images.length > 1 && (
                    <div className="hero-sub-images">
                      {viewingProperty.images.slice(1).map((img, idx) => (
                        <div key={idx} className="sub-image-wrapper">
                          <img
                            src={`http://localhost:5000${img}?v=${encodeURIComponent(new Date(viewingProperty.updatedAt || Date.now()).getTime())}`}
                            alt={`Property View ${idx + 2}`}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="hero-no-image">
                  <FaHome className="no-image-icon" />
                  <p>No images available for this property</p>
                </div>
              )}
            </div>

            <div className="property-view-body">
              <div className="property-view-header">
                <h2>{viewingProperty.propertyType?.typeName || 'Real Estate Property'}</h2>
                <span className={`status-badge ${viewingProperty.status.toLowerCase()} large-badge`}>
                  {viewingProperty.status}
                </span>
              </div>

              <div className="property-details-grid">
                <div className="detail-card">
                  <FaMapMarkerAlt className="detail-icon color-location" />
                  <div className="detail-info">
                    <span className="detail-label">Location</span>
                    <span className="detail-value">{viewingProperty.location}</span>
                  </div>
                </div>

                <div className="detail-card">
                  <FaHome className="detail-icon color-type" />
                  <div className="detail-info">
                    <span className="detail-label">Property Type</span>
                    <span className="detail-value">{viewingProperty.propertyType?.typeName || '-'}</span>
                  </div>
                </div>

                <div className="detail-card">
                  <FaMoneyBillWave className="detail-icon color-price" />
                  <div className="detail-info">
                    <span className="detail-label">Price</span>
                    <span className="detail-value">${viewingProperty.price.toLocaleString()}</span>
                  </div>
                </div>

                <div className="detail-card">
                  <FaUserCircle className="detail-icon color-owner" />
                  <div className="detail-info">
                    <span className="detail-label">Owner</span>
                    <span className="detail-value">{viewingProperty.owner?.fullName || '-'}</span>
                  </div>
                </div>
              </div>

              <div className="property-description-section">
                <h3>Description</h3>
                <div className="description-box">
                  {viewingProperty.description ? (
                    <p>{viewingProperty.description}</p>
                  ) : (
                    <p className="no-description">No description provided for this property.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Properties;
