import React, { useState, useEffect } from 'react';
import { Moon, Sun, Settings, Upload, FileText, BarChart3 } from 'lucide-react';
import { useApiKey } from './hooks/useApiKey';
import SettingsPage from './components/SettingsPage';
import UploadSystem from './components/UploadSystem';
import RubricBuilder from './components/RubricBuilder';
import EvaluationEngine from './components/EvaluationEngine';
import ResultsDashboard from './components/ResultsDashboard';
import AutoImprovement from './components/AutoImprovement';
import ResponseDetail from './components/ResponseDetail';
import DemoModeIndicator from './components/DemoModeIndicator';
import apiClient from './utils/apiClient';

function App() {
  const { apiKey, provider, isConfigured } = useApiKey();
  const [darkMode, setDarkMode] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [showRubricBuilder, setShowRubricBuilder] = useState(false);
  const [showImprovement, setShowImprovement] = useState(null);
  const [showDetail, setShowDetail] = useState(null);
  const [currentView, setCurrentView] = useState('welcome');
  
  const [responses, setResponses] = useState([]);
  const [selectedRubricId, setSelectedRubricId] = useState(null);
  const [customRubric, setCustomRubric] = useState(null);
  const [results, setResults] = useState([]);
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    if (!isConfigured) {
      setShowSettings(true);
    }
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleLoadDemo = async () => {
    try {
      const data = await apiClient.getDemoResults();
      setResults(data.results);
      setIsDemoMode(true);
      setCurrentView('results');
    } catch (error) {
      console.error('Failed to load demo data:', error);
    }
  };

  const handleDataLoaded = (data) => {
    setResponses(data);
    setShowUpload(false);
    setCurrentView('home');
    setTimeout(() => {
      setShowRubricBuilder(true);
    }, 100);
  };

const handleRubricSelect = (rubricId, customRubric = null) => {
    setSelectedRubricId(rubricId);
    setCustomRubric(customRubric);
    setShowRubricBuilder(false);
    setTimeout(() => {
      setCurrentView('evaluate');
    }, 100);
  };

  const handleEvaluationComplete = (result) => {
    setResults(result.results.filter(r => !r.error));
    setCurrentView('results');
    setIsDemoMode(false);
  };

  const handleRowClick = (result) => {
    setShowDetail(result);
  };

  const handleImproveClick = (result) => {
    setShowDetail(null);
    setShowImprovement(result);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Neo LLM Judge
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Auto-Grade Your LLM Responses
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="Toggle dark mode"
              >
                {darkMode ? (
                  <Sun className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                ) : (
                  <Moon className="w-5 h-5 text-gray-600" />
                )}
              </button>

              <button
                onClick={() => setShowSettings(true)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="Settings"
              >
                <Settings className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isDemoMode && currentView === 'results' && (
          <DemoModeIndicator onConfigureClick={() => setShowSettings(true)} />
        )}

        {currentView === 'welcome' && (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-4 text-gray-900 dark:text-white">
                Welcome to Neo LLM Judge
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Evaluate customer support responses using customizable quality rubrics powered by AI
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div
                onClick={handleLoadDemo}
                className="card hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-primary"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FileText className="w-6 h-6 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold mb-2">Try Demo Mode</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Explore with 20 pre-evaluated responses. No API key required.
                    </p>
                    <div className="mt-3">
                      <span className="text-primary font-semibold text-sm">
                        Start exploring →
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div
                onClick={() => isConfigured ? setShowUpload(true) : setShowSettings(true)}
                className="card hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-primary"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Upload className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold mb-2">Evaluate Your Responses</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Upload your own data and get real-time AI evaluations.
                    </p>
                    <div className="mt-3">
                      <span className="text-primary font-semibold text-sm">
                        {isConfigured ? 'Upload data →' : 'Configure API key →'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
              <h3 className="font-bold mb-3 text-blue-900 dark:text-blue-300">
                Features
              </h3>
              <ul className="grid md:grid-cols-2 gap-3 text-sm text-blue-800 dark:text-blue-400">
                <li className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <span>Multi-provider LLM support (Claude, GPT-4, Gemini, Ollama)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <span>Customizable evaluation rubrics</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <span>Real-time batch processing with progress tracking</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <span>AI-powered improvement suggestions</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <span>Comprehensive analytics dashboard</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <span>CSV/JSON file upload support</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {currentView === 'evaluate' && (
          <EvaluationEngine
            responses={responses}
            rubricId={selectedRubricId}
            customRubric={customRubric}
            apiKey={apiKey}
            provider={provider}
            onComplete={handleEvaluationComplete}
          />
        )}

        {currentView === 'results' && results.length > 0 && (
          <ResultsDashboard results={results} onRowClick={handleRowClick} />
        )}
      </main>

      {showSettings && (
        <SettingsPage 
          onClose={(validated) => {
            setShowSettings(false);
            if (validated && apiKey) {
              setShowUpload(true);
            }
          }} 
        />
      )}
      {showUpload && <UploadSystem onDataLoaded={handleDataLoaded} onClose={() => setShowUpload(false)} />}
      {showRubricBuilder && (
        <RubricBuilder
          onRubricSelect={handleRubricSelect}
          onClose={() => setShowRubricBuilder(false)}
        />
      )}
      {showDetail && (
        <ResponseDetail
          result={showDetail}
          onClose={() => setShowDetail(null)}
          onImprove={!isDemoMode && isConfigured ? handleImproveClick : null}
        />
      )}
      {showImprovement && (
        <AutoImprovement
          result={showImprovement}
          rubricId={selectedRubricId}
          customRubric={customRubric}
          apiKey={apiKey}
          provider={provider}
          onClose={() => setShowImprovement(null)}
        />
      )}
    </div>
  );
}

export default App;