import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { opportunityAPI } from '../services/api';
import { ArrowLeft, Edit, Brain, User, Calendar, DollarSign, TrendingUp } from 'lucide-react';

const OpportunityDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [overrideReason, setOverrideReason] = useState('');

  const { data: opportunity, isLoading, error } = useQuery(
    ['opportunity', id],
    () => opportunityAPI.getById(id)
  );

  const overrideMutation = useMutation(
    ({ approval_status, reason }) => opportunityAPI.overrideApproval(id, { approval_status, reason }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['opportunity', id]);
        queryClient.invalidateQueries('opportunities');
        toast.success('Approval status overridden successfully');
        setShowOverrideModal(false);
        setOverrideReason('');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to override approval');
      },
    }
  );

  const handleOverride = (status) => {
    if (!overrideReason.trim()) {
      toast.error('Please provide a reason for the override');
      return;
    }

    overrideMutation.mutate({
      approval_status: status,
      reason: overrideReason,
    });
  };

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
        <div className="text-red-600 text-lg">Error loading opportunity</div>
        <p className="text-gray-600 mt-2">{error.message}</p>
      </div>
    );
  }

  const opp = opportunity.data;

  return (
    <div>
      <div className="mb-6">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Opportunities</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div className="card p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{opp.opportunity_name}</h1>
                <p className="text-gray-600 mt-1">Created {format(new Date(opp.created_at), 'MMM dd, yyyy')}</p>
              </div>
              <div className="flex space-x-2">
                <button className="btn-secondary flex items-center space-x-2">
                  <Edit className="h-4 w-4" />
                  <span>Edit</span>
                </button>
                {opp.approval_status === 'MANUAL_REVIEW' && (
                  <button
                    onClick={() => setShowOverrideModal(true)}
                    className="btn-warning flex items-center space-x-2"
                  >
                    <User className="h-4 w-4" />
                    <span>Override</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600">Pipeline Status</p>
                <span className={getPipelineBadge(opp.pipeline_status)}>
                  {opp.pipeline_status}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Lead Source</p>
                <p className="text-sm text-gray-900">{opp.lead_source}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Win Probability</p>
                <div className="flex items-center">
                  <span className="text-sm text-gray-900">
                    {(opp.win_probability * 100).toFixed(0)}%
                  </span>
                  <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full"
                      style={{ width: `${opp.win_probability * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Deal Size</p>
                <p className="text-sm font-semibold text-gray-900">
                  ${parseFloat(opp.deal_size).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Opportunity Details</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={opp.triaged}
                    readOnly
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm text-gray-700">Triaged</span>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={opp.sales_poc}
                    readOnly
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm text-gray-700">Sales POC Available</span>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={opp.technical_poc}
                    readOnly
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm text-gray-700">Technical POC Available</span>
                </div>
              </div>

              {opp.next_steps && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Next Steps</h3>
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md">
                    {opp.next_steps}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* AI Evaluation */}
          {opp.ai_reason && (
            <div className="card p-6 bg-blue-50 border-blue-200">
              <div className="flex items-center space-x-2 mb-4">
                <Brain className="h-5 w-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-blue-900">AI Evaluation</h2>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-700">Decision:</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    opp.approval_status === 'AUTO_APPROVED' ? 'bg-green-100 text-green-800' :
                    opp.approval_status === 'AUTO_REJECTED' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {opp.approval_status}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-700">Confidence:</span>
                  <span className="text-sm text-blue-900">
                    {opp.ai_confidence ? `${(opp.ai_confidence * 100).toFixed(0)}%` : 'N/A'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-700">Evaluated:</span>
                  <span className="text-sm text-blue-900">
                    {opp.ai_checked_at ? format(new Date(opp.ai_checked_at), 'MMM dd, yyyy HH:mm') : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-sm font-medium text-blue-700">Reason:</span>
                  <p className="text-sm text-blue-800 mt-1 bg-white p-3 rounded-md">
                    {opp.ai_reason}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Approval Status */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Approval Status</h2>
            <div className="space-y-3">
              <div className="text-center">
                <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${getApprovalBadge(opp.approval_status)}`}>
                  {opp.approval_status}
                </span>
              </div>
              {opp.approved_by && (
                <div className="text-sm text-gray-600 text-center">
                  Approved by: <span className="font-medium">{opp.approved_by}</span>
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">Deal Value</span>
                </div>
                <span className="text-sm font-semibold text-gray-900">
                  ${parseFloat(opp.deal_size).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">Probability</span>
                </div>
                <span className="text-sm font-semibold text-gray-900">
                  {(opp.win_probability * 100).toFixed(0)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">Created</span>
                </div>
                <span className="text-sm text-gray-900">
                  {format(new Date(opp.created_at), 'MMM dd, yyyy')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Override Modal */}
      {showOverrideModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Override Approval</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reason for Override
                </label>
                <textarea
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  rows={3}
                  className="form-input"
                  placeholder="Explain why you are overriding the AI decision..."
                />
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => handleOverride('AUTO_APPROVED')}
                  disabled={overrideMutation.isLoading}
                  className="btn-success flex-1"
                >
                  {overrideMutation.isLoading ? 'Processing...' : 'Approve'}
                </button>
                <button
                  onClick={() => handleOverride('AUTO_REJECTED')}
                  disabled={overrideMutation.isLoading}
                  className="btn-danger flex-1"
                >
                  {overrideMutation.isLoading ? 'Processing...' : 'Reject'}
                </button>
                <button
                  onClick={() => {
                    setShowOverrideModal(false);
                    setOverrideReason('');
                  }}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OpportunityDetail;
