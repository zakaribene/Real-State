import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { FaBuilding, FaUsers, FaUser, FaDollarSign, FaHandshake } from 'react-icons/fa';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalProperties: 0,
    activeTenants: 0,
    registeredOwners: 0,
    totalIncome: 0,
    ongoingDeals: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    // Refresh stats every 30 seconds
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/api/dashboard/stats');
      setStats(res.data);
    } catch (error) {
      toast.error('Failed to fetch dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Properties',
      value: stats.totalProperties,
      icon: FaBuilding,
      color: '#3b82f6'
    },
    {
      title: 'Active Tenants',
      value: stats.activeTenants,
      icon: FaUsers,
      color: '#10b981'
    },
    {
      title: 'Registered Owners',
      value: stats.registeredOwners,
      icon: FaUser,
      color: '#f59e0b'
    },
    {
      title: 'Total Income',
      value: `$${stats.totalIncome.toLocaleString()}`,
      icon: FaDollarSign,
      color: '#8b5cf6'
    },
    // {
    //   title: 'Ongoing Deals',
    //   value: stats.ongoingDeals,
    //   icon: FaHandshake,
    //   color: '#ef4444'
    // }
  ];

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <h1 className="dashboard-title">Dashboard</h1>
      <div className="stats-grid">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="stat-card">
              <div className="stat-icon" style={{ background: `${card.color}20`, color: card.color }}>
                <Icon />
              </div>
              <div className="stat-content">
                <h3 className="stat-value">{card.value}</h3>
                <p className="stat-title">{card.title}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;
