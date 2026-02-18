import React, { useState, useEffect } from 'react';
import { ArrowLeft, Activity, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { opportunityAPI } from '../services/api';

const AILogs = () => {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLive, setIsLive] = useState(true);

  const fetchLogs = async () => {
    try {
      const response = await opportunityAPI.getAILogs();
      setLogs(response.data.logs || []);
    } catch (error) {
      console.error('Failed to fetch AI logs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    
    if (isLive) {
      const interval = setInterval(fetchLogs, 2000); // Refresh every 2 seconds
      return () => clearInterval(interval);
    }
  }, [isLive]);

  const getLogLevelIcon = (level) => {
    switch (level) {
      case 'info':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'warn':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getLogLevelColor = (level) => {
    switch (level) {
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'warn':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const formatMessage = (message) => {
    if (typeof message === 'object') {
      return JSON.stringify(message, null, 2);
    }
    return message;
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => window.history.back()}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <Activity className="h-6 w-6 mr-3 text-blue-600" />
            AI Processing Logs
          </h1>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-green-500' : 'bg-gray-400'}`}></div>
              <span className="text-sm font-medium">
                {isLive ? 'Live' : 'Paused'}
              </span>
            </div>
            
            <button
              onClick={() => setIsLive(!isLive)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                isLive 
                  ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                  : 'bg-green-100 text-green-700 hover:bg-green-200'
              }`}
            >
              {isLive ? 'Pause' : 'Resume'}
            </button>
            
            <button
              onClick={fetchLogs}
              className="btn-secondary flex items-center space-x-2"
            >
              <Clock className="h-4 w-4" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Loading AI logs...</span>
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-12">
            <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No AI Logs Available</h3>
            <p className="text-gray-600">
              Submit an opportunity through the form or AI chat to see processing logs here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {logs.map((log, index) => (
              <div key={index} className="border rounded-lg overflow-hidden">
                <div className={`px-4 py-2 flex items-center justify-between ${getLogLevelColor(log.level)}`}>
                  <div className="flex items-center space-x-3">
                    {getLogLevelIcon(log.level)}
                    <span className="font-medium text-sm">{log.level.toUpperCase()}</span>
                    <span className="text-sm font-mono">{log.timestamp}</span>
                  </div>
                  <span className="text-xs font-mono opacity-75">{log.service}</span>
                </div>
                
                <div className="bg-white p-4">
                  <div className="mb-3">
                    <span className="text-sm font-medium text-gray-700">Message:</span>
                    <div className="mt-1 text-sm">
                      {formatMessage(log.message)}
                    </div>
                  </div>
                  
                  {log.opportunityId && (
                    <div className="mb-2">
                      <span className="text-sm font-medium text-gray-700">Opportunity ID:</span>
                      <span className="ml-2 text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                        {log.opportunityId}
                      </span>
                    </div>
                  )}
                  
                  {log.opportunityName && (
                    <div className="mb-2">
                      <span className="text-sm font-medium text-gray-700">Opportunity:</span>
                      <span className="ml-2 text-sm">{log.opportunityName}</span>
                    </div>
                  )}
                  
                  {log.decision && (
                    <div className="mb-2">
                      <span className="text-sm font-medium text-gray-700">Decision:</span>
                      <span className={`ml-2 px-2 py-1 rounded text-xs font-medium ${
                        log.decision === 'AUTO_APPROVED' ? 'bg-green-100 text-green-800' :
                        log.decision === 'AUTO_REJECTED' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {log.decision}
                      </span>
                    </div>
                  )}
                  
                  {log.confidence && (
                    <div className="mb-2">
                      <span className="text-sm font-medium text-gray-700">Confidence:</span>
                      <span className="ml-2 text-sm">{(log.confidence * 100).toFixed(0)}%</span>
                    </div>
                  )}
                  
                  {log.reason && (
                    <div className="mb-2">
                      <span className="text-sm font-medium text-gray-700">Reason:</span>
                      <span className="ml-2 text-sm">{log.reason}</span>
                    </div>
                  )}
                  
                  {log.error && (
                    <div className="mb-2">
                      <span className="text-sm font-medium text-red-700">Error:</span>
                      <span className="ml-2 text-sm text-red-600">{log.error}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AILogs;
