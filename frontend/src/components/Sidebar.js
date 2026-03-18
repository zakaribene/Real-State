import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FaHome,
  FaBuilding,
  FaKey,
  FaUser,
  FaUsers,
  FaHandshake,
  FaChartBar,
  FaBars
} from 'react-icons/fa';
import './Sidebar.css';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/', icon: FaHome, label: 'Dashboard' },
    { path: '/property-types', icon: FaBuilding, label: 'Registrations' },
    { path: '/properties', icon: FaKey, label: 'Properties' },
    { path: '/owners', icon: FaUser, label: 'Owners' },
    { path: '/tenants', icon: FaUsers, label: 'Tenants' },
    { path: '/deals', icon: FaHandshake, label: 'Deals' },
    { path: '/reports', icon: FaChartBar, label: 'Reports' }
  ];

  return (
    <div className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header">
        <h2 className={isOpen ? '' : 'hidden'}>Real Estate</h2>
        <button className="toggle-btn" onClick={() => setIsOpen(!isOpen)}>
          <FaBars />
        </button>
      </div>
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${isActive ? 'active' : ''}`}
              title={!isOpen ? item.label : ''}
            >
              <Icon className="nav-icon" />
              {isOpen && <span className="nav-label">{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;
