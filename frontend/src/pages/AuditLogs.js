import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { format } from 'date-fns';
import { opportunityAPI } from '../services/api';
import { Search, Filter, FileText, User, Clock, ArrowRight } from 'lucide-react';

const AuditLogs = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [opportunityFilter, setOpportunityFilter] = useState('');

  const { data: auditLogs, isLoading, error } = useQuery(
    ['auditLogs', opportunityFilter],
    () => opportunityAPI.getAuditLogs(opportunityFilter || null),
    { keepPreviousData: true }
  );

  const { data: opportunities } = useQuery('opportunities', () => opportunityAPI.getAll());

  const filteredLogs = auditLogs?.data?.filter(log => {
    const matchesSearch = searchTerm === '' || 
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.changed_by?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  }) || [];

  const getActionColor = (action) => {
    const colors = {
      CREATE: 'text-green-600 bg-green-100',
      UPDATE: 'text-blue-600 bg-blue-100',
      MANUAL_OVERRIDE: 'text-yellow-600 bg-yellow-100',
      AI_EVALUATION: 'text-purple-600 bg-purple-100',
      AI_REEVALUATION: 'text-indigo-600 bg-indigo-100',
    };
    return colors[action] || 'text-gray-600 bg-gray-100';
  };

  const formatValue = (value) => {
    if (value === null || value === undefined) return 'N/A';
    if (typeof value === 'object') {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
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
        <div className="text-red-600 text-lg">Error loading audit logs</div>
        <p className="text-gray-600 mt-2">{error.message}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Audit Logs</h1>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <FileText className="h-4 w-4" />
          <span>{filteredLogs.length} total logs</span>
        </div>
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
              Search logs
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by action or user..."
                className="form-input pl-10"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Opportunity
            </label>
            <select
              value={opportunityFilter}
              onChange={(e) => setOpportunityFilter(e.target.value)}
              className="form-input"
            >
              <option value="">All Opportunities</option>
              {opportunities?.data?.map(opp => (
                <option key={opp.id} value={opp.id}>
                  {opp.opportunity_name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Logs List */}
      <div className="space-y-4">
        {filteredLogs.length === 0 ? (
          <div className="card p-12 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No audit logs found</h3>
            <p className="text-gray-600">
              {searchTerm || opportunityFilter 
                ? 'Try adjusting your filters' 
                : 'Audit logs will appear here as opportunities are created and modified'}
            </p>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div key={log.id} className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getActionColor(log.action)}`}>
                    {log.action}
                  </span>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <User className="h-4 w-4" />
                    <span>{log.changed_by || 'System'}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Clock className="h-4 w-4" />
                    <span>{format(new Date(log.changed_at), 'MMM dd, yyyy HH:mm:ss')}</span>
                  </div>
                </div>
                {log.opportunity && (
                  <div className="text-sm">
                    <span className="text-gray-600">Opportunity: </span>
                    <a
                      href={`/opportunity/${log.opportunity_id}`}
                      className="text-primary-600 hover:text-primary-900 font-medium"
                    >
                      {log.opportunity.opportunity_name}
                    </a>
                  </div>
                )}
              </div>

              {/* Change Details */}
              {(log.old_value || log.new_value) && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Change Details</h4>
                  
                  {log.old_value && log.new_value && (
                    <div className="space-y-2">
                      {Object.keys(log.new_value).map(key => {
                        const oldValue = log.old_value[key];
                        const newValue = log.new_value[key];
                        
                        // Skip if values are the same
                        if (JSON.stringify(oldValue) === JSON.stringify(newValue)) {
                          return null;
                        }

                        return (
                          <div key={key} className="flex items-start space-x-2">
                            <span className="text-sm font-medium text-gray-700 min-w-0 flex-1">
                              {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}:
                            </span>
                            <ArrowRight className="h-4 w-4 text-gray-400 flex-shrink-0 mt-0.5" />
                            <div className="flex-1 min-w-0">
                              {oldValue !== undefined && (
                                <div className="text-sm text-red-600 bg-red-50 px-2 py-1 rounded mb-1">
                                  {formatValue(oldValue)}
                                </div>
                              )}
                              <div className="text-sm text-green-600 bg-green-50 px-2 py-1 rounded">
                                {formatValue(newValue)}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {log.new_value && !log.old_value && (
                    <div className="space-y-2">
                      {Object.entries(log.new_value).map(([key, value]) => (
                        <div key={key} className="flex items-start space-x-2">
                          <span className="text-sm font-medium text-gray-700">
                            {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}:
                          </span>
                          <span className="text-sm text-green-600 bg-green-50 px-2 py-1 rounded flex-1">
                            {formatValue(value)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AuditLogs;
