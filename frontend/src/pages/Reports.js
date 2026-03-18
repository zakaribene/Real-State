import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { 
  FaFilePdf, 
  FaFileExcel, 
  FaBuilding, 
  FaUserTie, 
  FaUsers, 
  FaHandshake, 
  FaHourglassHalf, 
  FaCheckCircle, 
  FaMoneyBillWave 
} from 'react-icons/fa';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import './Reports.css';

const Reports = () => {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Fetch all-time data on mount
  useEffect(() => {
    fetchReport(true);
  }, []);

  const fetchReport = async (isAllTime = false) => {
    // If not doing all-time fetch, validate dates if partially filled
    if (!isAllTime) {
      if ((fromDate && !toDate) || (!fromDate && toDate)) {
        toast.error('Please select both from and to dates, or leave both empty for all-time');
        return;
      }
    }

    try {
      setLoading(true);
      // Determine query string
      let queryString = '';
      if (!isAllTime && fromDate && toDate) {
        queryString = `?fromDate=${fromDate}&toDate=${toDate}`;
      } else if (isAllTime) {
        // Enforce empty strings just in case this is called directly
        queryString = '';
      }

      const res = await api.get(`/api/reports${queryString}`);
      setReportData(res.data);
      setIsInitialLoad(false);
      
      if (!isAllTime) {
        toast.success(queryString ? 'Filtered report generated' : 'All-time report generated');
      }
    } catch (error) {
      console.error('Report fetch error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch report';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const exportToPDF = () => {
    if (!reportData) {
      toast.error('Please generate a report first');
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Real Estate Report', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    const dateRangeText = (reportData.dateRange.fromDate && reportData.dateRange.toDate)
      ? `${new Date(reportData.dateRange.fromDate).toLocaleDateString()} - ${new Date(reportData.dateRange.toDate).toLocaleDateString()}`
      : 'All Time';
    
    doc.text(`Date Range: ${dateRangeText}`, 105, 30, { align: 'center' });
    
    let y = 50;
    doc.setFontSize(14);
    doc.text('Summary', 20, y);
    y += 10;
    
    doc.setFontSize(11);
    const summary = [
      `Total Properties: ${reportData.totalProperties}`,
      `Total Owners: ${reportData.totalOwners}`,
      `Total Tenants: ${reportData.totalTenants}`,
      `Total Deals: ${reportData.totalDeals}`,
      `Active Deals: ${reportData.activeDeals}`,
      `Completed Deals: ${reportData.completedDeals}`,
      `Total Income: $${reportData.totalIncome.toLocaleString()}`
    ];
    
    summary.forEach(item => {
      doc.text(item, 20, y);
      y += 8;
    });

    doc.save('real-estate-report.pdf');
    toast.success('PDF exported successfully');
  };

  const exportToExcel = () => {
    if (!reportData) {
      toast.error('Please generate a report first');
      return;
    }

    const dateRangeText = (reportData.dateRange.fromDate && reportData.dateRange.toDate)
      ? `${new Date(reportData.dateRange.fromDate).toLocaleDateString()} - ${new Date(reportData.dateRange.toDate).toLocaleDateString()}`
      : 'All Time';

    const data = [
      ['Report Summary'],
      ['Date Range', dateRangeText],
      [],
      ['Metric', 'Value'],
      ['Total Properties', reportData.totalProperties],
      ['Total Owners', reportData.totalOwners],
      ['Total Tenants', reportData.totalTenants],
      ['Total Deals', reportData.totalDeals],
      ['Active Deals', reportData.activeDeals],
      ['Completed Deals', reportData.completedDeals],
      ['Total Income', `$${reportData.totalIncome.toLocaleString()}`]
    ];

    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Report');
    XLSX.writeFile(wb, 'real-estate-report.xlsx');
    toast.success('Excel exported successfully');
  };

  const getMetricCards = () => {
    if (!reportData) return [];
    
    return [
      {
        title: 'Total Properties',
        value: reportData.totalProperties ?? 0,
        icon: <FaBuilding />,
        colorClass: 'color-properties'
      },
      {
        title: 'Total Owners',
        value: reportData.totalOwners ?? 0,
        icon: <FaUserTie />,
        colorClass: 'color-owners'
      },
      {
        title: 'Total Tenants',
        value: reportData.totalTenants ?? 0,
        icon: <FaUsers />,
        colorClass: 'color-tenants'
      },
      {
        title: 'Total Deals',
        value: reportData.totalDeals ?? 0,
        icon: <FaHandshake />,
        colorClass: 'color-deals'
      },
      {
        title: 'Active Deals',
        value: reportData.activeDeals ?? 0,
        icon: <FaHourglassHalf />,
        colorClass: 'color-active-deals'
      },
      {
        title: 'Completed Deals',
        value: reportData.completedDeals ?? 0,
        icon: <FaCheckCircle />,
        colorClass: 'color-completed-deals'
      },
      {
        title: 'Total Income',
        value: `$${(reportData.totalIncome || 0).toLocaleString()}`,
        icon: <FaMoneyBillWave />,
        colorClass: 'color-income'
      }
    ];
  };

  return (
    <div className="reports-page">
      <div className="page-header">
        <h1 className="page-title">Reports Dashboard</h1>
        {reportData && (
          <div className="export-buttons">
            <button className="btn-export pdf-btn" onClick={exportToPDF}>
              <FaFilePdf /> Export PDF
            </button>
            <button className="btn-export excel-btn" onClick={exportToExcel}>
              <FaFileExcel /> Export Excel
            </button>
          </div>
        )}
      </div>
      
      <div className="reports-filter">
        <div className="filter-group">
          <label>From Date</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label>To Date</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
        <button 
          className="btn-primary" 
          onClick={() => fetchReport(false)} 
          disabled={loading}
        >
          {loading ? 'Generating...' : 'Generate Report'}
        </button>
      </div>

      {loading && isInitialLoad ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading reports...</p>
        </div>
      ) : reportData ? (
        <div className="report-content">
          <div className="report-date-range">
            <strong>Selected Range: </strong>
            <span className="badge">
              {reportData.dateRange.fromDate && reportData.dateRange.toDate 
                ? `${new Date(reportData.dateRange.fromDate).toLocaleDateString()} - ${new Date(reportData.dateRange.toDate).toLocaleDateString()}`
                : 'All Time'}
            </span>
          </div>

          <div className="summary-cards-grid">
            {getMetricCards().map((card, index) => (
              <div key={index} className={`summary-card ${card.colorClass}`}>
                <div className="card-icon-wrapper">
                  {card.icon}
                </div>
                <div className="card-info">
                  <h3 className="card-title">{card.title}</h3>
                  <p className="card-value">{card.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="no-report-message">
          <p>Select a date range and click "Generate Report" to view data.</p>
        </div>
      )}
    </div>
  );
};

export default Reports;
