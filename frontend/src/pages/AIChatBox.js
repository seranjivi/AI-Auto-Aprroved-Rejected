import React, { useState, useEffect } from 'react';
import { Send, Bot, Loader2, CheckCircle, XCircle, Clock, FileText, Settings } from 'lucide-react';
import { opportunityAPI } from '../services/api';

const AIChatBox = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [processingSteps, setProcessingSteps] = useState([]);
  const [showDebug, setShowDebug] = useState(false);

  const addMessage = (message) => {
    setMessages(prev => [...prev, message]);
  };

  const addProcessingStep = (step) => {
    setProcessingSteps(prev => [...prev, step]);
  };

  const clearProcessingSteps = () => {
    setProcessingSteps([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: input,
      timestamp: new Date().toLocaleTimeString()
    };

    addMessage(userMessage);
    setInput('');
    setIsLoading(true);
    clearProcessingSteps();

    try {
      // Parse input to extract opportunity data
      const opportunityData = parseOpportunityInput(input);
      
      // Add initial processing step
      addProcessingStep({
        id: 1,
        status: 'processing',
        text: '� Parsing opportunity data...',
        timestamp: new Date().toLocaleTimeString()
      });

      await new Promise(resolve => setTimeout(resolve, 500));

      // Call AI evaluation API with detailed logging
      const response = await opportunityAPI.evaluateWithDetails(opportunityData);

      if (response.success) {
        // Update processing steps with detailed logs
        setProcessingSteps(response.data.logs);

        const aiMessage = {
          id: Date.now() + 1,
          type: 'ai',
          content: response.data,
          debug: response.debug,
          timestamp: new Date().toLocaleTimeString()
        };

        addMessage(aiMessage);
      } else {
        throw new Error(response.message || 'AI evaluation failed');
      }

    } catch (error) {
      addProcessingStep([{
        id: 999,
        status: 'error',
        text: '❌ AI evaluation failed',
        timestamp: new Date().toLocaleTimeString(),
        error: error.message
      }]);

      const errorMessage = {
        id: Date.now() + 1,
        type: 'error',
        content: error.response?.data?.message || error.message || 'Failed to evaluate opportunity',
        timestamp: new Date().toLocaleTimeString()
      };

      addMessage(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const parseOpportunityInput = (input) => {
    // Simple parsing - in real app, this would be more sophisticated
    const lines = input.split('\n').filter(line => line.trim());
    const data = {
      opportunity_name: 'Chat Test Opportunity',
      win_probability: 0.8,
      pipeline_status: 'Qualified',
      lead_source: 'Referral',
      deal_size: 150000,
      triaged: true,
      sales_poc: true,
      technical_poc: true,
      next_steps: 'Ready to close'
    };

    // Try to extract probability from input
    const probMatch = input.match(/(\d+)%/);
    if (probMatch) {
      data.win_probability = parseInt(probMatch[1]) / 100;
    }

    // Try to extract name
    const nameMatch = input.match(/name[:\s]+(.+)/i);
    if (nameMatch) {
      data.opportunity_name = nameMatch[1].trim();
    }

    return data;
  };

  const getStatusIcon = (decision) => {
    switch (decision) {
      case 'AUTO_APPROVED':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'AUTO_REJECTED':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (decision) => {
    switch (decision) {
      case 'AUTO_APPROVED':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'AUTO_REJECTED':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Chat Sidebar */}
      <div className="w-96 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <Bot className="h-5 w-5 mr-2 text-blue-600" />
            AI Evaluation Chat
          </h2>
        </div>
        
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs rounded-lg p-3 ${
                  message.type === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                {message.type === 'ai' && (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 mb-2">
                      {getStatusIcon(message.content.approval_status)}
                      <span className={`font-semibold px-2 py-1 rounded text-xs ${getStatusColor(message.content.approval_status)}`}>
                        {message.content.approval_status}
                      </span>
                    </div>
                    <div className="text-sm space-y-1">
                      <p><strong>Opportunity:</strong> {message.content.opportunity_name}</p>
                      <p><strong>Win Probability:</strong> {(message.content.win_probability * 100).toFixed(0)}%</p>
                      <p><strong>Confidence:</strong> {(message.content.ai_confidence * 100).toFixed(0)}%</p>
                      <p><strong>Reason:</strong> {message.content.ai_reason}</p>
                    </div>
                    
                    {/* Developer Debug Panel */}
                    {message.debug && (
                      <div className="mt-3 border border-gray-200 rounded-lg">
                        <div 
                          className="bg-gray-100 px-3 py-2 flex items-center justify-between cursor-pointer"
                          onClick={() => setShowDebug(!showDebug)}
                        >
                          <span className="text-xs font-semibold text-gray-700 flex items-center">
                            <Settings className="h-3 w-3 mr-2" />
                            Developer Debug Info
                          </span>
                          <span className="text-xs text-gray-500">
                            {showDebug ? 'Hide' : 'Show'}
                          </span>
                        </div>
                        
                        {showDebug && (
                          <div className="p-3 bg-gray-50 text-xs">
                            <div className="mb-3">
                              <strong className="text-gray-700">Request ID:</strong>
                              <code className="ml-2 bg-gray-200 px-2 py-1 rounded">
                                {message.debug.requestId}
                              </code>
                            </div>
                            
                            <div className="mb-3">
                              <strong className="text-gray-700">Input Data:</strong>
                              <pre className="mt-1 bg-gray-900 text-green-400 p-2 rounded overflow-x-auto text-xs">
                                {JSON.stringify(message.debug.input, null, 2)}
                              </pre>
                            </div>
                            
                            <div className="mb-3">
                              <strong className="text-gray-700">Processing Steps:</strong>
                              {Object.entries(message.debug.processing).map(([step, data]) => (
                                <div key={step} className="mt-2 border-l-2 border-blue-300 pl-3">
                                  <div className="font-medium text-blue-700">
                                    Step {step.replace('step', '')}: {data.name}
                                  </div>
                                  <div className="mt-1">
                                    <strong>Status:</strong> 
                                    <span className={`ml-1 px-2 py-1 rounded text-xs ${
                                      data.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                      {data.status}
                                    </span>
                                  </div>
                                  <div className="mt-2">
                                    <strong>Details:</strong>
                                    <pre className="mt-1 bg-gray-100 p-2 rounded text-xs overflow-x-auto">
                                      {JSON.stringify(data.details, null, 2)}
                                    </pre>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
                {message.type === 'error' && (
                  <div className="text-red-600">
                    {message.content}
                  </div>
                )}
                {message.type === 'user' && (
                  <div className="whitespace-pre-wrap">{message.content}</div>
                )}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {message.timestamp}
              </div>
            </div>
          ))}
        </div>

        {/* Processing Steps */}
        {processingSteps.length > 0 && (
          <div className="border-t border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center">
              <FileText className="h-4 w-4 mr-2 text-blue-600" />
              AI Processing Steps:
            </h3>
            <div className="space-y-2">
              {processingSteps.map((step) => (
                <div key={step.id} className="border-l-2 border-gray-200 pl-3 py-1">
                  <div className="flex items-start space-x-2">
                    {step.status === 'processing' && <Loader2 className="h-4 w-4 animate-spin text-blue-600 mt-0.5" />}
                    {step.status === 'completed' && <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />}
                    {step.status === 'error' && <XCircle className="h-4 w-4 text-red-600 mt-0.5" />}
                    <div className="flex-1">
                      <div className={`text-sm font-medium ${
                        step.status === 'processing' ? 'text-blue-600' : 
                        step.status === 'completed' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {step.text}
                      </div>
                      
                      {/* Show detailed information */}
                      {step.details && (
                        <div className="mt-2 bg-gray-50 rounded p-2 text-xs text-gray-600">
                          {Object.entries(step.details).map(([key, value]) => (
                            <div key={key} className="mb-1">
                              <span className="font-medium">{key}:</span> {value}
                            </div>
                          ))}
                        </div>
                      )}
                      
                      {/* Show error details */}
                      {step.error && (
                        <div className="mt-1 text-xs text-red-600 bg-red-50 rounded p-2">
                          {step.error}
                        </div>
                      )}
                      
                      <div className="text-xs text-gray-400 mt-1">{step.timestamp}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Input Form */}
        <div className="border-t border-gray-200 p-4">
          <form onSubmit={handleSubmit} className="space-y-2">
            <div className="flex space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter opportunity details (e.g., 'Test Deal - 85% win probability')"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </div>
            <div className="text-xs text-gray-500">
              Try: "Test Deal - 85% win probability" or "High Value Deal - 95% win probability"
            </div>
          </form>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <Bot className="h-16 w-16 text-blue-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">AI Evaluation Assistant</h1>
          <p className="text-gray-600 mb-6">
            Submit opportunity details in the chat to see real-time AI processing and decision making
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-md">
            <h3 className="font-semibold text-blue-900 mb-4">How it works:</h3>
            <div className="space-y-2 text-sm text-blue-800">
              <p>📝 <strong>Input:</strong> Enter opportunity details</p>
              <p>🔍 <strong>Parse:</strong> System extracts key data</p>
              <p>📊 <strong>Analyze:</strong> Applies business rules</p>
              <p>🤖 <strong>Evaluate:</strong> AI makes decision</p>
              <p>✅ <strong>Result:</strong> Shows approval status</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChatBox;
