import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { opportunityAPI } from '../services/api';
import { PlusCircle, Filter, Brain, DollarSign, TrendingUp } from 'lucide-react';

const OpportunityList = () => {
  const [filters, setFilters] = useState({
    pipeline_status: '',
    approval_status: '',
  });

  const { data: opportunities, isLoading, error } = useQuery(
    ['opportunities', filters],
    () => opportunityAPI.getAll(filters),
    { keepPreviousData: true }
  );

  const getApprovalBadge = (status) => {
    const variants = {
      AUTO_APPROVED: 'badge-success',
      AUTO_REJECTED: 'badge-danger',
      MANUAL_REVIEW: 'badge-warning',
    };
    return variants[status] || 'badge-primary';
  };

  const getPipelineBadge = (status) => {
    const variants = {
      Prospect: 'badge-primary',
      Qualified: 'badge-success',
      Won: 'badge-success',
      Lost: 'badge-danger',
    };
    return variants[status] || 'badge-primary';
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 text-lg">Error loading opportunities</div>
        <p className="text-gray-600 mt-2">{error.message}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Sales Opportunities</h1>
        <Link
          to="/opportunity/new"
          className="btn-primary flex items-center space-x-2"
        >
          <PlusCircle className="h-4 w-4" />
          <span>New Opportunity</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="h-4 w-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Filters</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pipeline Status
            </label>
            <select
              value={filters.pipeline_status}
              onChange={(e) => setFilters({ ...filters, pipeline_status: e.target.value })}
              className="form-input"
            >
              <option value="">All Statuses</option>
              <option value="Prospect">Prospect</option>
              <option value="Qualified">Qualified</option>
              <option value="Won">Won</option>
              <option value="Lost">Lost</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Approval Status
            </label>
            <select
              value={filters.approval_status}
              onChange={(e) => setFilters({ ...filters, approval_status: e.target.value })}
              className="form-input"
            >
              <option value="">All Statuses</option>
              <option value="AUTO_APPROVED">Auto Approved</option>
              <option value="AUTO_REJECTED">Auto Rejected</option>
              <option value="MANUAL_REVIEW">Manual Review</option>
            </select>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Opportunities</p>
              <p className="text-2xl font-bold text-gray-900">{opportunities?.count || 0}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-primary-600" />
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Auto Approved</p>
              <p className="text-2xl font-bold text-green-600">
                {opportunities?.data?.filter(o => o.approval_status === 'AUTO_APPROVED').length || 0}
              </p>
            </div>
            <Brain className="h-8 w-8 text-green-600" />
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Manual Review</p>
              <p className="text-2xl font-bold text-yellow-600">
                {opportunities?.data?.filter(o => o.approval_status === 'MANUAL_REVIEW').length || 0}
              </p>
            </div>
            <Filter className="h-8 w-8 text-yellow-600" />
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-gray-900">
                ${opportunities?.data?.reduce((sum, o) => sum + parseFloat(o.deal_size), 0).toLocaleString() || 0}
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-primary-600" />
          </div>
        </div>
      </div>

      {/* Opportunities Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Opportunity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pipeline Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Win Probability
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Deal Size
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  AI Approval
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  AI Confidence
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {opportunities?.data?.map((opportunity) => (
                <tr key={opportunity.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {opportunity.opportunity_name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {opportunity.lead_source}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={getPipelineBadge(opportunity.pipeline_status)}>
                      {opportunity.pipeline_status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="text-sm text-gray-900">
                        {(opportunity.win_probability * 100).toFixed(0)}%
                      </div>
                      <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full"
                          style={{ width: `${opportunity.win_probability * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${parseFloat(opportunity.deal_size).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={getApprovalBadge(opportunity.approval_status)}>
                      {opportunity.approval_status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {opportunity.ai_confidence ? (
                      <div className="flex items-center">
                        <span className="text-sm text-gray-900">
                          {(opportunity.ai_confidence * 100).toFixed(0)}%
                        </span>
                        <Brain className="ml-2 h-4 w-4 text-blue-500" />
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <Link
                      to={`/opportunity/${opportunity.id}`}
                      className="text-primary-600 hover:text-primary-900"
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {opportunities?.data?.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No opportunities found</p>
            <Link
              to="/opportunity/new"
              className="mt-4 inline-flex items-center text-primary-600 hover:text-primary-900"
            >
              <PlusCircle className="h-4 w-4 mr-2" />
              Create your first opportunity
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default OpportunityList;
