import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaUser, FaCog, FaLock, FaSignOutAlt, FaChevronDown, FaSearch, FaTimes } from 'react-icons/fa';
import api from '../utils/api';
import { toast } from 'react-toastify';
import './TopNavbar.css';

const TopNavbar = ({ toggleSidebar }) => {
  const { admin, logout, updateAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [profileData, setProfileData] = useState({
    fullName: admin?.fullName || '',
    email: admin?.email || ''
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (admin) {
      setProfileData({
        fullName: admin.fullName || '',
        email: admin.email || ''
      });
    }
  }, [admin]);

  // Sync search box with current URL (?search=...)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const urlValue = params.get('search') || '';
    setSearchValue((prev) => (prev === urlValue ? prev : urlValue));
  }, [location.pathname, location.search]);

  // Debounced URL update when typing (applies to all pages)
  useEffect(() => {
    const handle = setTimeout(() => {
      const params = new URLSearchParams(location.search);
      const current = params.get('search') || '';

      if (searchValue.trim()) {
        params.set('search', searchValue.trim());
      } else {
        params.delete('search');
      }

      const nextSearch = params.toString();
      const next = nextSearch ? `?${nextSearch}` : '';
      const currentSearch = location.search || '';

      if (currentSearch !== next) {
        navigate({ pathname: location.pathname, search: next }, { replace: true });
      }
    }, 300);

    return () => clearTimeout(handle);
  }, [searchValue, location.pathname, location.search, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/api/auth/profile', profileData);
      updateAdmin(res.data);
      setShowEditProfile(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      await api.put('/api/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      setShowChangePassword(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('profileImage', file);

    try {
      const res = await api.post('/api/auth/upload-profile-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      updateAdmin({ ...admin, profileImage: res.data.profileImage });
      toast.success('Profile image uploaded successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload image');
    }
  };

  return (
    <div className="top-navbar">
      <div className="navbar-left">
        <button className="menu-toggle" onClick={toggleSidebar}>
          ☰
        </button>
        <h1 className="navbar-title">Admin Panel</h1>
        <div className="global-search" role="search">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            aria-label="Search"
          />
          {searchValue && (
            <button
              type="button"
              className="clear-search"
              onClick={() => setSearchValue('')}
              aria-label="Clear search"
            >
              <FaTimes />
            </button>
          )}
        </div>
      </div>
      <div className="navbar-right" ref={dropdownRef}>
        <div className="profile-dropdown">
          <button
            className="profile-btn"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <div className="profile-avatar">
              {admin?.profileImage ? (
                <img src={`http://localhost:5000${admin.profileImage}`} alt="Profile" />
              ) : (
                <FaUser />
              )}
            </div>
            <span className="profile-name">{admin?.fullName || 'Admin'}</span>
            <FaChevronDown className="dropdown-icon" />
          </button>
          {dropdownOpen && (
            <div className="dropdown-menu">
              <button onClick={() => { setShowEditProfile(true); setDropdownOpen(false); }}>
                <FaUser /> Edit Profile
              </button>
              <button onClick={() => { setShowChangePassword(true); setDropdownOpen(false); }}>
                <FaLock /> Change Password
              </button>
              <label className="upload-label">
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                <FaCog /> Upload Image
              </label>
              <button onClick={handleLogout}>
                <FaSignOutAlt /> Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {showEditProfile && (
        <div className="modal-overlay" onClick={() => setShowEditProfile(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Edit Profile</h2>
            <form onSubmit={handleProfileUpdate}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  value={profileData.fullName}
                  onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowEditProfile(false)}>Cancel</button>
                <button type="submit">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showChangePassword && (
        <div className="modal-overlay" onClick={() => setShowChangePassword(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Change Password</h2>
            <form onSubmit={handlePasswordChange}>
              <div className="form-group">
                <label>Current Password</label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  required
                  minLength={6}
                />
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowChangePassword(false)}>Cancel</button>
                <button type="submit">Change Password</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TopNavbar;
