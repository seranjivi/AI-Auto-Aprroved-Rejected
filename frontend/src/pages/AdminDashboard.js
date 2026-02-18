import React from 'react';
import { useQuery } from 'react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { opportunityAPI } from '../services/api';
import { Brain, TrendingUp, DollarSign, Users, AlertTriangle } from 'lucide-react';

const AdminDashboard = () => {
  const { data: opportunities, isLoading } = useQuery(
    'opportunities',
    () => opportunityAPI.getAll(),
    { refetchInterval: 30000 } // Refresh every 30 seconds
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const opps = opportunities?.data || [];

  // Calculate statistics
  const totalOpportunities = opps.length;
  const totalValue = opps.reduce((sum, opp) => sum + parseFloat(opp.deal_size), 0);
  const autoApproved = opps.filter(opp => opp.approval_status === 'AUTO_APPROVED').length;
  const autoRejected = opps.filter(opp => opp.approval_status === 'AUTO_REJECTED').length;
  const manualReview = opps.filter(opp => opp.approval_status === 'MANUAL_REVIEW').length;
  const avgWinProbability = opps.length > 0 
    ? opps.reduce((sum, opp) => sum + opp.win_probability, 0) / opps.length 
    : 0;

  // Pipeline status distribution
  const pipelineData = ['Prospect', 'Qualified', 'Won', 'Lost'].map(status => ({
    name: status,
    count: opps.filter(opp => opp.pipeline_status === status).length,
  }));

  // Approval status distribution
  const approvalData = [
    { name: 'Auto Approved', value: autoApproved, color: '#10b981' },
    { name: 'Auto Rejected', value: autoRejected, color: '#ef4444' },
    { name: 'Manual Review', value: manualReview, color: '#f59e0b' },
  ];

  // Lead source distribution
  const leadSourceData = ['Referral', 'Cold Call', 'Marketing', 'Partner'].map(source => ({
    name: source,
    count: opps.filter(opp => opp.lead_source === source).length,
    value: opps.filter(opp => opp.lead_source === source)
      .reduce((sum, opp) => sum + parseFloat(opp.deal_size), 0),
  }));

  // Recent opportunities needing attention
  const recentOpportunities = opps
    .filter(opp => opp.approval_status === 'MANUAL_REVIEW')
    .slice(0, 5);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Opportunities</p>
              <p className="text-2xl font-bold text-gray-900">{totalOpportunities}</p>
            </div>
            <Users className="h-8 w-8 text-primary-600" />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Pipeline Value</p>
              <p className="text-2xl font-bold text-gray-900">${totalValue.toLocaleString()}</p>
            </div>
            <DollarSign className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Win Probability</p>
              <p className="text-2xl font-bold text-gray-900">{(avgWinProbability * 100).toFixed(1)}%</p>
            </div>
            <TrendingUp className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Need Review</p>
              <p className="text-2xl font-bold text-yellow-600">{manualReview}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Pipeline Status Chart */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Pipeline Status Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={pipelineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* AI Approval Distribution */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">AI Approval Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={approvalData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {approvalData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Lead Source Analysis */}
      <div className="card p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Lead Source Analysis</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Lead Source
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Count
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Value
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Avg Deal Size
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Win Rate
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {leadSourceData.map((source) => {
                const sourceOpps = opps.filter(opp => opp.lead_source === source.name);
                const avgDealSize = sourceOpps.length > 0 ? source.value / sourceOpps.length : 0;
                const winRate = sourceOpps.length > 0 
                  ? (sourceOpps.filter(opp => opp.pipeline_status === 'Won').length / sourceOpps.length * 100).toFixed(1)
                  : 0;

                return (
                  <tr key={source.name}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {source.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {source.count}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ${source.value.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ${avgDealSize.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {winRate}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Opportunities Needing Attention */}
      {recentOpportunities.length > 0 && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Opportunities Needing Review</h2>
          <div className="space-y-3">
            {recentOpportunities.map((opp) => (
              <div key={opp.id} className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                <div>
                  <p className="font-medium text-gray-900">{opp.opportunity_name}</p>
                  <p className="text-sm text-gray-600">
                    ${parseFloat(opp.deal_size).toLocaleString()} • {(opp.win_probability * 100).toFixed(0)}% win probability
                  </p>
                </div>
                <button
                  onClick={() => window.location.href = `/opportunity/${opp.id}`}
                  className="btn-warning text-sm"
                >
                  Review
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Performance Summary */}
      <div className="card p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Brain className="h-5 w-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">AI Performance Summary</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{autoApproved}</p>
            <p className="text-sm text-gray-600">Auto Approved</p>
            <p className="text-xs text-gray-500">
              {totalOpportunities > 0 ? ((autoApproved / totalOpportunities) * 100).toFixed(1) : 0}% of total
            </p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{autoRejected}</p>
            <p className="text-sm text-gray-600">Auto Rejected</p>
            <p className="text-xs text-gray-500">
              {totalOpportunities > 0 ? ((autoRejected / totalOpportunities) * 100).toFixed(1) : 0}% of total
            </p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-yellow-600">{manualReview}</p>
            <p className="text-sm text-gray-600">Manual Review</p>
            <p className="text-xs text-gray-500">
              {totalOpportunities > 0 ? ((manualReview / totalOpportunities) * 100).toFixed(1) : 0}% of total
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
