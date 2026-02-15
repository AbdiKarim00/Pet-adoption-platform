'use client';

import { useState } from 'react';
import { apiClient } from '@/lib/api';
import { isAxiosError } from 'axios';
import {
  ReportType,
  GroupBy,
  AdoptionTrendsReport,
  DonationPatternsReport,
  PlatformUsageReport
} from '@/types';

export const ReportGenerator: React.FC = () => {
  const [reportType, setReportType] = useState<ReportType>('adoption_trends');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [groupBy, setGroupBy] = useState<GroupBy>('month');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportData, setReportData] = useState<AdoptionTrendsReport[] | DonationPatternsReport[] | PlatformUsageReport | null>(null);

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!startDate || !endDate) {
      setError('Please select both start and end dates');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setReportData(null);

      const response = await apiClient.post<{ report: AdoptionTrendsReport[] | DonationPatternsReport[] | PlatformUsageReport }>('/api/admin/reports', {
        report_type: reportType,
        start_date: startDate,
        end_date: endDate,
        group_by: groupBy,
      });

      setReportData(response.data.report);
    } catch (err: unknown) {
      setError(isAxiosError(err) ? err.response?.data?.error?.message || 'Failed to generate report' : 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const renderAdoptionTrendsReport = (data: AdoptionTrendsReport[]) => (
    <div className="overflow-x-auto">
      <table className="min-w-full border-2 border-gray-300">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold">Period</th>
            <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold">Applications Submitted</th>
            <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold">Approved</th>
            <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold">Rejected</th>
            <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold">Adoptions Completed</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={index} className="hover:bg-gray-50">
              <td className="px-4 py-2 border-2 border-gray-300">{row.period}</td>
              <td className="px-4 py-2 border-2 border-gray-300">{row.applications_submitted}</td>
              <td className="px-4 py-2 border-2 border-gray-300 text-green-600">{row.applications_approved}</td>
              <td className="px-4 py-2 border-2 border-gray-300 text-red-600">{row.applications_rejected}</td>
              <td className="px-4 py-2 border-2 border-gray-300 font-bold">{row.adoptions_completed}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderDonationPatternsReport = (data: DonationPatternsReport[]) => (
    <div className="overflow-x-auto">
      <table className="min-w-full border-2 border-gray-300">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold">Period</th>
            <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold">Total Donations</th>
            <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold">Total Amount (KES)</th>
            <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold">Average Donation</th>
            <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold">Anonymous</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={index} className="hover:bg-gray-50">
              <td className="px-4 py-2 border-2 border-gray-300">{row.period}</td>
              <td className="px-4 py-2 border-2 border-gray-300">{row.total_donations}</td>
              <td className="px-4 py-2 border-2 border-gray-300 font-bold">
                {row.total_amount.toLocaleString()}
              </td>
              <td className="px-4 py-2 border-2 border-gray-300">
                {row.average_donation.toLocaleString()}
              </td>
              <td className="px-4 py-2 border-2 border-gray-300">{row.anonymous_donations}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderPlatformUsageReport = (data: PlatformUsageReport) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="border-2 border-gray-300 rounded p-4 bg-blue-50">
        <h4 className="font-bold text-gray-800 mb-2">Users</h4>
        <p className="text-sm text-gray-600">Total Users: <span className="font-bold">{data.total_users}</span></p>
        <p className="text-sm text-gray-600">New Users: <span className="font-bold text-green-600">{data.new_users}</span></p>
        <p className="text-sm text-gray-600">Active Users: <span className="font-bold">{data.active_users}</span></p>
      </div>
      <div className="border-2 border-gray-300 rounded p-4 bg-green-50">
        <h4 className="font-bold text-gray-800 mb-2">Listings</h4>
        <p className="text-sm text-gray-600">Total Listings: <span className="font-bold">{data.total_listings}</span></p>
        <p className="text-sm text-gray-600">New Listings: <span className="font-bold text-green-600">{data.new_listings}</span></p>
      </div>
      <div className="border-2 border-gray-300 rounded p-4 bg-purple-50">
        <h4 className="font-bold text-gray-800 mb-2">Applications</h4>
        <p className="text-sm text-gray-600">Total Applications: <span className="font-bold">{data.total_applications}</span></p>
        <p className="text-sm text-gray-600">New Applications: <span className="font-bold text-green-600">{data.new_applications}</span></p>
      </div>
    </div>
  );

  return (
    <div className="bg-white border-2 border-gray-300 rounded p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Report Generator</h2>

      <form onSubmit={handleGenerateReport} className="space-y-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Report Type
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as ReportType)}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded focus:outline-none focus:border-blue-500"
            >
              <option value="adoption_trends">Adoption Trends</option>
              <option value="donation_patterns">Donation Patterns</option>
              <option value="platform_usage">Platform Usage</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Group By
            </label>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value as GroupBy)}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded focus:outline-none focus:border-blue-500"
              disabled={reportType === 'platform_usage'}
            >
              <option value="day">Day</option>
              <option value="week">Week</option>
              <option value="month">Month</option>
              <option value="year">Year</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded focus:outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded focus:outline-none focus:border-blue-500"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 border-2 border-blue-700 font-medium"
        >
          {loading ? 'Generating...' : 'Generate Report'}
        </button>
      </form>

      {error && (
        <div className="bg-red-50 border-2 border-red-300 rounded p-4 mb-6">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {reportData && (
        <div className="border-2 border-gray-300 rounded p-4">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Report Results</h3>
          {reportType === 'adoption_trends' && renderAdoptionTrendsReport(reportData as AdoptionTrendsReport[])}
          {reportType === 'donation_patterns' && renderDonationPatternsReport(reportData as DonationPatternsReport[])}
          {reportType === 'platform_usage' && renderPlatformUsageReport(reportData as PlatformUsageReport)}
        </div>
      )}
    </div>
  );
};
