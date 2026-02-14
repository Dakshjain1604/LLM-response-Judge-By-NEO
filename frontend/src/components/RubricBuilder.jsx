import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, X, AlertCircle } from 'lucide-react';
import apiClient from '../utils/apiClient';
import { validateRubric } from '../utils/validators';

const RubricBuilder = ({ onRubricSelect, onClose, initialRubric = null }) => {
  const [rubrics, setRubrics] = useState([]);
  const [selectedRubricId, setSelectedRubricId] = useState(null);
  const [customMode, setCustomMode] = useState(false);
  const [rubricName, setRubricName] = useState('');
  const [rubricDescription, setRubricDescription] = useState('');
  const [criteria, setCriteria] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRubrics();
  }, []);

  useEffect(() => {
    if (initialRubric) {
      setCustomMode(true);
      setRubricName(initialRubric.name || '');
      setRubricDescription(initialRubric.description || '');
      setCriteria(initialRubric.criteria || {});
    }
  }, [initialRubric]);

  const loadRubrics = async () => {
    try {
      const data = await apiClient.getRubrics();
      setRubrics(data);
      if (data.length > 0 && !selectedRubricId) {
        setSelectedRubricId(data[0].id);
      }
    } catch (err) {
      setError('Failed to load rubrics');
    } finally {
      setLoading(false);
    }
  };

  const addCriterion = () => {
    const newKey = `criterion_${Object.keys(criteria).length + 1}`;
    setCriteria({
      ...criteria,
      [newKey]: {
        weight: 20,
        description: '',
        scale: {
          '1': 'Poor',
          '2': 'Below Average',
          '3': 'Average',
          '4': 'Good',
          '5': 'Excellent',
        },
      },
    });
  };

  const removeCriterion = (key) => {
    const newCriteria = { ...criteria };
    delete newCriteria[key];
    setCriteria(newCriteria);
  };

  const updateCriterion = (key, field, value) => {
    setCriteria({
      ...criteria,
      [key]: {
        ...criteria[key],
        [field]: value,
      },
    });
  };

  const updateScale = (criterionKey, scaleKey, value) => {
    setCriteria({
      ...criteria,
      [criterionKey]: {
        ...criteria[criterionKey],
        scale: {
          ...criteria[criterionKey].scale,
          [scaleKey]: value,
        },
      },
    });
  };

  const getTotalWeight = () => {
    return Object.values(criteria).reduce((sum, c) => sum + (c.weight || 0), 0);
  };

  const handleSave = async () => {
    const rubric = {
      name: rubricName,
      description: rubricDescription,
      criteria,
    };

    const validationError = validateRubric(rubric);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      await apiClient.createRubric(rubric);
      await loadRubrics();
      setCustomMode(false);
      setError(null);
    } catch (err) {
      setError('Failed to save rubric: ' + err.message);
    }
  };

  const handleSelect = () => {
    if (customMode) {
      const rubric = {
        name: rubricName,
        description: rubricDescription,
        criteria,
      };
      const validationError = validateRubric(rubric);
      if (validationError) {
        setError(validationError);
        return;
      }
      onRubricSelect(null, rubric);
    } else if (selectedRubricId) {
      onRubricSelect(selectedRubricId, null);
    }
    if (onClose) onClose();
  };

  const totalWeight = getTotalWeight();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in overflow-y-auto">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-5xl w-full mx-4 my-8 animate-slide-up">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Evaluation Rubric</h2>
          {onClose && (
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          )}
        </div>

        <div className="p-6 space-y-6 max-h-[calc(100vh-250px)] overflow-y-auto">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-800 dark:text-red-400">{error}</p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => setCustomMode(false)}
              className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-colors ${
                !customMode
                  ? 'bg-primary text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              Use Preset
            </button>
            <button
              onClick={() => setCustomMode(true)}
              className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-colors ${
                customMode
                  ? 'bg-primary text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              Create Custom
            </button>
          </div>

          {!customMode ? (
            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                rubrics.map((rubric) => (
                  <div
                    key={rubric.id}
                    onClick={() => setSelectedRubricId(rubric.id)}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                      selectedRubricId === rubric.id
                        ? 'border-primary bg-primary/5'
                        : 'border-gray-200 dark:border-gray-700 hover:border-primary/50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-lg">{rubric.name}</h3>
                      {rubric.is_preset && (
                        <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                          Preset
                        </span>
                      )}
                    </div>
                    {rubric.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        {rubric.description}
                      </p>
                    )}
                    <div className="space-y-2">
                      {Object.entries(rubric.criteria).map(([key, criterion]) => (
                        <div
                          key={key}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="font-medium capitalize">
                            {key.replace(/_/g, ' ')}
                          </span>
                          <span className="text-gray-500">{criterion.weight}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Rubric Name *
                </label>
                <input
                  type="text"
                  value={rubricName}
                  onChange={(e) => setRubricName(e.target.value)}
                  placeholder="e.g., Custom Support Evaluation"
                  className="input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Description
                </label>
                <textarea
                  value={rubricDescription}
                  onChange={(e) => setRubricDescription(e.target.value)}
                  placeholder="Optional description"
                  rows="2"
                  className="input"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold">
                    Criteria (Total Weight: {totalWeight}%)
                  </h3>
                  <button onClick={addCriterion} className="btn-primary flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Add Criterion
                  </button>
                </div>

                {totalWeight !== 100 && Object.keys(criteria).length > 0 && (
                  <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mb-4">
                    <p className="text-sm text-amber-800 dark:text-amber-400">
                      Warning: Total weight must equal 100%
                    </p>
                  </div>
                )}

                <div className="space-y-4">
                  {Object.entries(criteria).map(([key, criterion]) => (
                    <div
                      key={key}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <input
                          type="text"
                          value={key}
                          onChange={(e) => {
                            const newCriteria = { ...criteria };
                            newCriteria[e.target.value] = criterion;
                            delete newCriteria[key];
                            setCriteria(newCriteria);
                          }}
                          placeholder="Criterion name"
                          className="input flex-1 mr-2"
                        />
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={criterion.weight}
                            onChange={(e) =>
                              updateCriterion(key, 'weight', parseInt(e.target.value) || 0)
                            }
                            min="0"
                            max="100"
                            className="input w-20 text-center"
                          />
                          <span className="text-sm">%</span>
                          <button
                            onClick={() => removeCriterion(key)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <textarea
                        value={criterion.description}
                        onChange={(e) => updateCriterion(key, 'description', e.target.value)}
                        placeholder="Description"
                        rows="2"
                        className="input mb-3"
                      />

                      <div className="space-y-2">
                        <p className="text-sm font-medium">Scale Definitions:</p>
                        {Object.entries(criterion.scale || {}).map(([score, desc]) => (
                          <div key={score} className="flex items-center gap-2">
                            <span className="text-sm font-semibold w-8">{score}:</span>
                            <input
                              type="text"
                              value={desc}
                              onChange={(e) => updateScale(key, score, e.target.value)}
                              placeholder={`Description for score ${score}`}
                              className="input text-sm"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {Object.keys(criteria).length > 0 && (
                <button onClick={handleSave} className="btn-secondary flex items-center gap-2">
                  <Save className="w-4 h-4" />
                  Save Rubric for Future Use
                </button>
              )}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3 justify-end">
          {onClose && (
            <button onClick={onClose} className="btn-secondary">
              Cancel
            </button>
          )}
          <button
            onClick={handleSelect}
            disabled={customMode ? totalWeight !== 100 || Object.keys(criteria).length === 0 : !selectedRubricId}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Use This Rubric
          </button>
        </div>
      </div>
    </div>
  );
};

export default RubricBuilder;