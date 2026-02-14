import React from 'react';
import { X, AlertTriangle, TrendingUp } from 'lucide-react';

const ResponseDetail = ({ result, onClose, onImprove }) => {
  const getScoreColor = (score) => {
    if (score >= 4) return 'text-green-600 dark:text-green-400';
    if (score >= 3) return 'text-blue-600 dark:text-blue-400';
    if (score >= 2) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBgColor = (score) => {
    if (score >= 4) return 'bg-green-100 dark:bg-green-900/20';
    if (score >= 3) return 'bg-blue-100 dark:bg-blue-900/20';
    if (score >= 2) return 'bg-yellow-100 dark:bg-yellow-900/20';
    return 'bg-red-100 dark:bg-red-900/20';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full mx-4 my-8 animate-slide-up">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-start">
          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-2">Response Evaluation Detail</h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Overall Score:</span>
                <span className={`text-2xl font-bold ${result.overall_score >= 70 ? 'text-green-600' : result.overall_score >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {result.overall_score.toFixed(1)}
                </span>
              </div>
              {result.percentile !== null && result.percentile !== undefined && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">Percentile:</span>
                  <span className="font-semibold">{result.percentile.toFixed(0)}th</span>
                </div>
              )}
              {result.critical_issues && (
                <div className="flex items-center gap-2 text-red-600">
                  <AlertTriangle className="w-5 h-5" />
                  <span className="font-semibold">Critical Issues</span>
                </div>
              )}
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[calc(100vh-250px)] overflow-y-auto">
          <div className="card bg-gray-50 dark:bg-gray-900">
            <h3 className="font-semibold mb-2">Question</h3>
            <p className="text-gray-700 dark:text-gray-300">{result.question}</p>
          </div>

          <div className="card bg-gray-50 dark:bg-gray-900">
            <h3 className="font-semibold mb-2">Response</h3>
            <p className="text-gray-700 dark:text-gray-300">{result.response}</p>
          </div>

          <div>
            <h3 className="font-bold text-lg mb-4">Criteria Breakdown</h3>
            <div className="grid grid-cols-1 gap-4">
              {Object.entries(result.criteria_scores).map(([criterion, data]) => (
                <div key={criterion} className="card">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="font-semibold capitalize text-lg">
                      {criterion.replace(/_/g, ' ')}
                    </h4>
                    <div className={`px-4 py-2 rounded-lg font-bold text-lg ${getScoreBgColor(data.score)} ${getScoreColor(data.score)}`}>
                      {data.score}/5
                    </div>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                    {data.justification}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {result.category && (
            <div className="card">
              <h3 className="font-semibold mb-2">Category</h3>
              <span className="inline-block bg-primary/10 text-primary px-3 py-1 rounded">
                {result.category}
              </span>
            </div>
          )}

          {result.created_at && (
            <div className="text-sm text-gray-500">
              Evaluated on: {new Date(result.created_at).toLocaleString()}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3 justify-end">
          {onImprove && (
            <button
              onClick={() => onImprove(result)}
              className="btn-primary flex items-center gap-2"
            >
              <TrendingUp className="w-4 h-4" />
              Generate Improvements
            </button>
          )}
          <button onClick={onClose} className="btn-secondary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResponseDetail;