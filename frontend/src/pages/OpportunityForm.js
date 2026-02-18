import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { opportunityAPI } from '../services/api';
import { ArrowLeft, Save, Brain } from 'lucide-react';

const OpportunityForm = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiEvaluation, setAiEvaluation] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm();

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      // Convert win probability from percentage to decimal
      const processedData = {
        ...data,
        win_probability: parseFloat(data.win_probability) / 100,
        deal_size: parseFloat(data.deal_size),
      };

      const response = await opportunityAPI.create(processedData);

      setAiEvaluation({
        decision: response.data.approval_status,
        reason: response.data.ai_reason,
        confidence: response.data.ai_confidence,
      });

      toast.success('Opportunity created successfully!');
      
      // Navigate after a short delay to show AI evaluation
      setTimeout(() => {
        navigate(`/opportunity/${response.data.id}`);
      }, 2000);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create opportunity');
    } finally {
      setIsSubmitting(false);
    }
  };

  const pipelineStatuses = ['Prospect', 'Qualified', 'Won', 'Lost'];
  const leadSources = ['Referral', 'Cold Call', 'Marketing', 'Partner'];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Opportunities</span>
        </button>
      </div>

      <div className="card p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Create New Opportunity</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="form-label">Opportunity Name *</label>
            <input
              {...register('opportunity_name', { required: 'Opportunity name is required' })}
              className="form-input"
              placeholder="Enter opportunity name"
            />
            {errors.opportunity_name && (
              <p className="mt-1 text-sm text-red-600">{errors.opportunity_name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="form-label">Win Probability (%) *</label>
              <input
                {...register('win_probability', {
                  required: 'Win probability is required',
                  min: { value: 0, message: 'Must be between 0 and 100' },
                  max: { value: 100, message: 'Must be between 0 and 100' },
                })}
                type="number"
                step="1"
                className="form-input"
                placeholder="75"
              />
              {errors.win_probability && (
                <p className="mt-1 text-sm text-red-600">{errors.win_probability.message}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">Enter percentage (0-100)</p>
            </div>

            <div>
              <label className="form-label">Deal Size ($) *</label>
              <input
                {...register('deal_size', {
                  required: 'Deal size is required',
                  min: { value: 0, message: 'Must be positive' },
                })}
                type="number"
                step="0.01"
                className="form-input"
                placeholder="100000"
              />
              {errors.deal_size && (
                <p className="mt-1 text-sm text-red-600">{errors.deal_size.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="form-label">Pipeline Status *</label>
              <select {...register('pipeline_status', { required: 'Pipeline status is required' })} className="form-input">
                <option value="">Select status</option>
                {pipelineStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {errors.pipeline_status && (
                <p className="mt-1 text-sm text-red-600">{errors.pipeline_status.message}</p>
              )}
            </div>

            <div>
              <label className="form-label">Lead Source *</label>
              <select {...register('lead_source', { required: 'Lead source is required' })} className="form-input">
                <option value="">Select source</option>
                {leadSources.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select>
              {errors.lead_source && (
                <p className="mt-1 text-sm text-red-600">{errors.lead_source.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-6">
              <label className="flex items-center space-x-2">
                <input {...register('triaged')} type="checkbox" className="rounded border-gray-300" />
                <span className="text-sm font-medium text-gray-700">Triaged</span>
              </label>

              <label className="flex items-center space-x-2">
                <input {...register('sales_poc')} type="checkbox" className="rounded border-gray-300" />
                <span className="text-sm font-medium text-gray-700">Sales POC Available</span>
              </label>

              <label className="flex items-center space-x-2">
                <input {...register('technical_poc')} type="checkbox" className="rounded border-gray-300" />
                <span className="text-sm font-medium text-gray-700">Technical POC Available</span>
              </label>
            </div>
          </div>

          <div>
            <label className="form-label">Next Steps</label>
            <textarea
              {...register('next_steps')}
              rows={4}
              className="form-input"
              placeholder="Describe the next steps for this opportunity..."
            />
          </div>

          {aiEvaluation && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Brain className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-blue-900">AI Evaluation</h3>
              </div>
              <div className="space-y-1 text-sm">
                <p><strong>Decision:</strong> 
                  <span className={`ml-2 px-2 py-1 rounded text-xs font-medium ${
                    aiEvaluation.decision === 'AUTO_APPROVED' ? 'bg-green-100 text-green-800' :
                    aiEvaluation.decision === 'AUTO_REJECTED' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {aiEvaluation.decision}
                  </span>
                </p>
                <p><strong>Confidence:</strong> {(aiEvaluation.confidence * 100).toFixed(0)}%</p>
                <p><strong>Reason:</strong> {aiEvaluation.reason}</p>
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex items-center space-x-2"
            >
              <Save className="h-4 w-4" />
              <span>{isSubmitting ? 'Creating...' : 'Create Opportunity'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OpportunityForm;
