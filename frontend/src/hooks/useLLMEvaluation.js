import { useState } from 'react';
import apiClient from '../utils/apiClient';

const BATCH_SIZE = 5;

export const useLLMEvaluation = () => {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, percentage: 0 });
  const [error, setError] = useState(null);

  const evaluateResponses = async (responses, rubricId, customRubric, apiKey, provider) => {
    setLoading(true);
    setError(null);
    setProgress({ current: 0, total: responses.length, percentage: 0 });

    const allResults = [];
    const failedItems = [];
    let successCount = 0;

    try {
      for (let i = 0; i < responses.length; i += BATCH_SIZE) {
        const batch = responses.slice(i, i + BATCH_SIZE);
        
        try {
          const batchResult = await apiClient.evaluateResponses(
            batch,
            rubricId,
            customRubric,
            apiKey,
            provider
          );

          if (batchResult.results) {
            allResults.push(...batchResult.results);
            successCount += batchResult.successful || batch.length;
          }

          setProgress({
            current: Math.min(i + batch.length, responses.length),
            total: responses.length,
            percentage: Math.min(((i + batch.length) / responses.length) * 100, 100)
          });

        } catch (batchError) {
          console.error(`Batch ${i / BATCH_SIZE + 1} failed:`, batchError);
          failedItems.push(...batch.map((item, idx) => ({
            index: i + idx,
            question: item.question,
            error: batchError.message
          })));
        }

        await new Promise(resolve => setTimeout(resolve, 500));
      }

      setProgress({
        current: responses.length,
        total: responses.length,
        percentage: 100
      });

      return {
        results: allResults,
        total: responses.length,
        successful: successCount,
        failed: failedItems.length,
        failedItems: failedItems
      };

    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const improveResponse = async (question, response, evaluation, rubricId, customRubric, apiKey, provider) => {
    setLoading(true);
    setError(null);

    try {
      const result = await apiClient.improveResponse(
        question,
        response,
        evaluation,
        rubricId,
        customRubric,
        apiKey,
        provider
      );
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const validateKey = async (provider, key) => {
    setLoading(true);
    setError(null);

    try {
      const result = await apiClient.validateApiKey(provider, key);
      return result.valid;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    progress,
    error,
    evaluateResponses,
    improveResponse,
    validateKey,
  };
};