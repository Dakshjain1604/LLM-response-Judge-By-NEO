import React, { useState, useEffect } from 'react';
import { Key, CheckCircle, XCircle, Loader } from 'lucide-react';
import { useApiKey } from '../hooks/useApiKey';
import { useLLMEvaluation } from '../hooks/useLLMEvaluation';
import { validateApiKey, validateProvider } from '../utils/validators';

const SettingsPage = ({ onClose }) => {
  const { apiKey, provider, saveApiKey, clearApiKey } = useApiKey();
  const { validateKey, loading } = useLLMEvaluation();
  
  const [tempKey, setTempKey] = useState(apiKey);
  const [tempProvider, setTempProvider] = useState(provider);
  const [validationStatus, setValidationStatus] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setTempKey(apiKey);
    setTempProvider(provider);
  }, [apiKey, provider]);

  const handleValidate = async () => {
    const keyError = validateApiKey(tempKey);
    const providerError = validateProvider(tempProvider);

    if (keyError || providerError) {
      setErrors({ key: keyError, provider: providerError });
      return;
    }

    setErrors({});
    const isValid = await validateKey(tempProvider, tempKey);
    setValidationStatus(isValid ? 'valid' : 'invalid');

    if (isValid) {
      saveApiKey(tempKey, tempProvider);
      setTimeout(() => {
        if (onClose) onClose(true);
      }, 1500);
    }
  };

  const handleClear = () => {
    clearApiKey();
    setTempKey('');
    setValidationStatus(null);
    setErrors({});
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full mx-4 animate-slide-up">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Key className="w-6 h-6 text-primary" />
            API Configuration
          </h2>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              LLM Provider
            </label>
            <select
              value={tempProvider}
              onChange={(e) => {
                setTempProvider(e.target.value);
                setValidationStatus(null);
              }}
              className="input"
            >
              <option value="anthropic">Anthropic (Claude 3.5 Sonnet)</option>
              <option value="openai">OpenAI (GPT-4)</option>
              <option value="gemini">Google Gemini</option>
              <option value="openrouter">OpenRouter</option>
              <option value="ollama">Ollama (Local)</option>
            </select>
            {errors.provider && (
              <p className="text-red-500 text-sm mt-1">{errors.provider}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              API Key
            </label>
            <input
              type="password"
              value={tempKey}
              onChange={(e) => {
                setTempKey(e.target.value);
                setValidationStatus(null);
              }}
              placeholder="Enter your API key"
              className="input font-mono"
            />
            {errors.key && (
              <p className="text-red-500 text-sm mt-1">{errors.key}</p>
            )}
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Your API key is stored locally in your browser and never sent to our servers.
            </p>
          </div>

          {validationStatus && (
            <div
              className={`p-4 rounded-lg flex items-center gap-3 ${
                validationStatus === 'valid'
                  ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                  : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
              }`}
            >
              {validationStatus === 'valid' ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <div>
                    <div className="font-semibold">API Key Confirmed! Taking you to Upload...</div>
                    <div className="text-sm mt-1 opacity-90">You can now upload your data for evaluation</div>
                  </div>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5" />
                  <span>Invalid API key. Please check and try again.</span>
                </>
              )}
            </div>
          )}

          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
              Getting Your API Key
            </h3>
            <ul className="text-sm text-blue-800 dark:text-blue-400 space-y-1">
              {tempProvider === 'anthropic' && (
                <>
                  <li>• Visit: console.anthropic.com</li>
                  <li>• Navigate to API Keys section</li>
                  <li>• Create a new key for Claude 3.5 Sonnet</li>
                </>
              )}
              {tempProvider === 'openai' && (
                <>
                  <li>• Visit: platform.openai.com/api-keys</li>
                  <li>• Create a new secret key</li>
                  <li>• Ensure GPT-4 access is enabled</li>
                </>
              )}
              {tempProvider === 'gemini' && (
                <>
                  <li>• Visit: makersuite.google.com/app/apikey</li>
                  <li>• Create API key for Gemini Pro</li>
                </>
              )}
              {tempProvider === 'ollama' && (
                <>
                  <li>• Install Ollama locally: ollama.ai</li>
                  <li>• Run: ollama pull llama2</li>
                  <li>• No API key needed for local models</li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3 justify-end">
          <button onClick={handleClear} className="btn-secondary">
            Clear
          </button>
          {onClose && (
            <button onClick={onClose} className="btn-secondary">
              Cancel
            </button>
          )}
          <button
            onClick={handleValidate}
            disabled={loading}
            className="btn-primary flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Validating...
              </>
            ) : (
              'Validate & Save'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;