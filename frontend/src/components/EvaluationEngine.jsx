import React, { useState } from 'react';
import { Play, Loader, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { useLLMEvaluation } from '../hooks/useLLMEvaluation';

const EvaluationEngine = ({ responses, rubricId, customRubric, apiKey, provider, onComplete }) => {
  const { evaluateResponses, loading, progress, error } = useLLMEvaluation();
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [result, setResult] = useState(null);
  const [criticalError, setCriticalError] = useState(null);

  const handleEvaluate = async () => {
    setStarted(true);
    setCriticalError(null);
    try {
      const evalResult = await evaluateResponses(responses, rubricId, customRubric, apiKey, provider);
      setResult(evalResult);
      setCompleted(true);
      
      setTimeout(() => {
        onComplete(evalResult);
      }, 1500);
    } catch (err) {
      console.error('Evaluation failed:', err);
      setCriticalError(err.message || 'Evaluation failed. Please check your API key and try again.');
      setCompleted(true);
    }
  };

  if (!started) {
    return (
      <div className="card text-center py-12">
        <div className="mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-full mb-4">
            <Play className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-2xl font-bold mb-2">Ready to Evaluate</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {responses.length} responses loaded and ready for evaluation
          </p>
        </div>
        <button onClick={handleEvaluate} className="btn-primary text-lg px-8 py-3">
          Start Evaluation
        </button>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="text-center py-8">
        {loading ? (
          <>
            <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-full mb-4">
              <Loader className="w-10 h-10 text-primary animate-spin" />
            </div>
            <h3 className="text-2xl font-bold mb-2">Evaluating Responses</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Processing {progress.current} of {progress.total} responses
            </p>
            
            <div className="max-w-md mx-auto">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 mb-2">
                <div
                  className="bg-primary h-4 rounded-full transition-all duration-300"
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>
              <p className="text-sm text-gray-500">
                {progress.percentage.toFixed(1)}% complete
              </p>
            </div>

            <p className="text-sm text-gray-500 mt-4">
              Estimated time remaining: {Math.ceil((progress.total - progress.current) * 2 / 60)} minutes
            </p>
          </>
        ) : completed ? (
          <>
            {criticalError ? (
              <>
                <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 dark:bg-red-900/20 rounded-full mb-4">
                  <XCircle className="w-10 h-10 text-red-600" />
                </div>
                <h3 className="text-2xl font-bold mb-2 text-red-600">Evaluation Failed</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {criticalError}
                </p>
                <button 
                  onClick={() => {
                    setStarted(false);
                    setCompleted(false);
                    setCriticalError(null);
                  }}
                  className="btn-secondary"
                >
                  Try Again
                </button>
              </>
            ) : result && result.failed > 0 ? (
              <>
                <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-100 dark:bg-yellow-900/20 rounded-full mb-4">
                  <AlertTriangle className="w-10 h-10 text-yellow-600" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Evaluation Complete with Warnings</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-2">
                  Successfully evaluated {result.successful} of {result.total} responses
                </p>
                <p className="text-yellow-600 dark:text-yellow-400 text-sm">
                  {result.failed} responses failed to evaluate
                </p>
              </>
            ) : (
              <>
                <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full mb-4">
                  <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Evaluation Complete!</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Successfully evaluated {progress.current} responses
                </p>
              </>
            )}
          </>
        ) : null}

        {error && !criticalError && (
          <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-800 dark:text-red-400">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EvaluationEngine;