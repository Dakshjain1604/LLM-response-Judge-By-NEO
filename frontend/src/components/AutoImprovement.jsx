import React, { useState } from 'react';
import { Sparkles, Loader, X, TrendingUp } from 'lucide-react';
import { useLLMEvaluation } from '../hooks/useLLMEvaluation';

const AutoImprovement = ({ result, rubricId, customRubric, apiKey, provider, onClose }) => {
  const { improveResponse, loading } = useLLMEvaluation();
  const [improvement, setImprovement] = useState(null);
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    setError(null);
    try {
      const evaluationData = {
        overall_score: result.overall_score,
        criteria_scores: result.criteria_scores,
        critical_issues: result.critical_issues,
      };

      const improvementData = await improveResponse(
        result.question,
        result.response,
        evaluationData,
        rubricId,
        customRubric,
        apiKey,
        provider
      );

      setImprovement(improvementData);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full mx-4 my-8 animate-slide-up">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            Response Improvement
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          <div className="card bg-gray-50 dark:bg-gray-900">
            <h3 className="font-semibold mb-2">Original Question</h3>
            <p className="text-gray-700 dark:text-gray-300">{result.question}</p>
          </div>

          <div className="card bg-gray-50 dark:bg-gray-900">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-semibold">Original Response</h3>
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  result.overall_score >= 70
                    ? 'bg-green-100 text-green-800'
                    : result.overall_score >= 50
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                Score: {result.overall_score.toFixed(1)}
              </span>
            </div>
            <p className="text-gray-700 dark:text-gray-300">{result.response}</p>
          </div>

          {!improvement && !loading && (
            <div className="text-center py-8">
              <button onClick={handleGenerate} className="btn-primary text-lg px-8 py-3 flex items-center gap-2 mx-auto">
                <Sparkles className="w-5 h-5" />
                Generate Improvements
              </button>
            </div>
          )}

          {loading && (
            <div className="text-center py-12">
              <Loader className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">Analyzing and generating improvements...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-red-800 dark:text-red-400">{error}</p>
            </div>
          )}

          {improvement && (
            <>
              <div className="card bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  Recommendations
                </h3>
                <ul className="space-y-2">
                  {improvement.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-blue-600 font-bold mt-0.5">{idx + 1}.</span>
                      <span className="text-gray-700 dark:text-gray-300">{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-green-600" />
                    Improved Response
                  </h3>
                  <span className="px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800">
                    Predicted: {improvement.predicted_score.toFixed(1)}
                    <span className="ml-2 text-xs">
                      (+{(improvement.predicted_score - result.overall_score).toFixed(1)})
                    </span>
                  </span>
                </div>
                <p className="text-gray-700 dark:text-gray-300 mb-4">{improvement.improved_response}</p>
                
                <div className="border-t border-green-200 dark:border-green-800 pt-3 mt-3">
                  <h4 className="font-semibold text-sm mb-2">Key Improvements:</h4>
                  <div className="flex flex-wrap gap-2">
                    {improvement.key_improvements.map((imp, idx) => (
                      <span
                        key={idx}
                        className="text-xs bg-green-200 dark:bg-green-900/40 text-green-800 dark:text-green-200 px-2 py-1 rounded"
                      >
                        {imp}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end">
          <button onClick={onClose} className="btn-primary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AutoImprovement;