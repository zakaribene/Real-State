import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { FaFilePdf, FaFileExcel } from 'react-icons/fa';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import Table from '../components/Table';
import './Reports.css';

const Reports = () => {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    if (!fromDate || !toDate) {
      toast.error('Please select both from and to dates');
      return;
    }

    try {
      setLoading(true);
      const res = await api.get(`/api/reports?fromDate=${fromDate}&toDate=${toDate}`);
      console.log('Report data received:', res.data);
      setReportData(res.data);
      toast.success('Report generated successfully');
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
    doc.text(`Date Range: ${new Date(reportData.dateRange.fromDate).toLocaleDateString()} - ${new Date(reportData.dateRange.toDate).toLocaleDateString()}`, 105, 30, { align: 'center' });
    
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

    const data = [
      ['Report Summary'],
      ['Date Range', `${new Date(reportData.dateRange.fromDate).toLocaleDateString()} - ${new Date(reportData.dateRange.toDate).toLocaleDateString()}`],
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

  // Convert report data to table rows
  const tableData = reportData ? [
    {
      metric: 'Total Properties',
      value: reportData.totalProperties ?? 0
    },
    {
      metric: 'Total Owners',
      value: reportData.totalOwners ?? 0
    },
    {
      metric: 'Total Tenants',
      value: reportData.totalTenants ?? 0
    },
    {
      metric: 'Total Deals',
      value: reportData.totalDeals ?? 0
    },
    {
      metric: 'Active Deals',
      value: reportData.activeDeals ?? 0
    },
    {
      metric: 'Completed Deals',
      value: reportData.completedDeals ?? 0
    },
    {
      metric: 'Total Income',
      value: `$${(reportData.totalIncome || 0).toLocaleString()}`
    }
  ] : [];

  // Debug log
  useEffect(() => {
    if (reportData) {
      console.log('Report data state:', reportData);
      console.log('Table data:', tableData);
    }
  }, [reportData, tableData]);

  const columns = ['Metric', 'Value'];

  const renderRow = (row) => (
    <tr key={row.metric}>
      <td><strong>{row.metric}</strong></td>
      <td>{row.value}</td>
    </tr>
  );

  return (
    <div className="reports-page">
      <div className="page-header">
        <h1 className="page-title">Reports</h1>
        {reportData && (
          <div className="export-buttons">
            <button className="btn-export" onClick={exportToPDF}>
              <FaFilePdf /> Export PDF
            </button>
            <button className="btn-export" onClick={exportToExcel}>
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
        <button className="btn-primary" onClick={fetchReport} disabled={loading}>
          {loading ? 'Generating...' : 'Generate Report'}
        </button>
      </div>

      {reportData && (
        <div className="report-content">
          <div className="report-date-range">
            <strong>Selected Date Range:</strong>{' '}
            {reportData.dateRange.fromDate && reportData.dateRange.toDate ? (
              <>
                {new Date(reportData.dateRange.fromDate).toLocaleDateString()} - {new Date(reportData.dateRange.toDate).toLocaleDateString()}
              </>
            ) : (
              'All Time'
            )}
          </div>

          {tableData.length > 0 ? (
            <Table
              columns={columns}
              data={tableData}
              renderRow={renderRow}
              loading={false}
            />
          ) : (
            <div className="no-data-message">
              <p>No data available for the selected date range.</p>
            </div>
          )}
        </div>
      )}

      {!reportData && !loading && (
        <div className="no-report-message">
          <p>Select a date range and click "Generate Report" to view data.</p>
        </div>
      )}
    </div>
  );
};

export default Reports;
