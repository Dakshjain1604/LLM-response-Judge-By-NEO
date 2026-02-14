import React from 'react';
import { AlertCircle } from 'lucide-react';

const DemoModeIndicator = ({ onConfigureClick }) => {
  return (
    <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-500 p-4 mb-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
          <div>
            <p className="font-semibold text-amber-900 dark:text-amber-300">
              Demo Mode Active
            </p>
            <p className="text-sm text-amber-800 dark:text-amber-400">
              You're viewing pre-evaluated sample data. Configure your API key to evaluate your own responses.
            </p>
          </div>
        </div>
        <button
          onClick={onConfigureClick}
          className="btn-primary whitespace-nowrap ml-4"
        >
          Configure API Key
        </button>
      </div>
    </div>
  );
};

export default DemoModeIndicator;