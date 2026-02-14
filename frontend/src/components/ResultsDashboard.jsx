import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, AlertTriangle, Search, Filter, ChevronDown, ChevronUp } from 'lucide-react';

const ResultsDashboard = ({ results, onRowClick }) => {
  const [filteredResults, setFilteredResults] = useState(results);
  const [sortField, setSortField] = useState('overall_score');
  const [sortOrder, setSortOrder] = useState('desc');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [scoreFilter, setScoreFilter] = useState('all');

  useEffect(() => {
    let filtered = [...results];

    if (searchTerm) {
      filtered = filtered.filter(
        (r) =>
          r.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.response.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter((r) => r.category === categoryFilter);
    }

    if (scoreFilter !== 'all') {
      if (scoreFilter === 'critical') {
        filtered = filtered.filter((r) => r.critical_issues);
      } else if (scoreFilter === 'excellent') {
        filtered = filtered.filter((r) => r.overall_score >= 90);
      } else if (scoreFilter === 'good') {
        filtered = filtered.filter((r) => r.overall_score >= 70 && r.overall_score < 90);
      } else if (scoreFilter === 'poor') {
        filtered = filtered.filter((r) => r.overall_score < 50);
      }
    }

    filtered.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    });

    setFilteredResults(filtered);
  }, [results, searchTerm, categoryFilter, scoreFilter, sortField, sortOrder]);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const categories = [...new Set(results.map((r) => r.category).filter(Boolean))];
  
  const stats = {
    total: results.length,
    average: (results.reduce((sum, r) => sum + r.overall_score, 0) / results.length).toFixed(1),
    critical: results.filter((r) => r.critical_issues).length,
    excellent: results.filter((r) => r.overall_score >= 90).length,
  };

  const scoreDistribution = [
    { name: '0-20', count: results.filter((r) => r.overall_score < 20).length },
    { name: '20-40', count: results.filter((r) => r.overall_score >= 20 && r.overall_score < 40).length },
    { name: '40-60', count: results.filter((r) => r.overall_score >= 40 && r.overall_score < 60).length },
    { name: '60-80', count: results.filter((r) => r.overall_score >= 60 && r.overall_score < 80).length },
    { name: '80-100', count: results.filter((r) => r.overall_score >= 80).length },
  ];

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600 dark:text-green-400';
    if (score >= 70) return 'text-blue-600 dark:text-blue-400';
    if (score >= 50) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBgColor = (score) => {
    if (score >= 90) return 'bg-green-100 dark:bg-green-900/20';
    if (score >= 70) return 'bg-blue-100 dark:bg-blue-900/20';
    if (score >= 50) return 'bg-yellow-100 dark:bg-yellow-900/20';
    return 'bg-red-100 dark:bg-red-900/20';
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="text-sm text-gray-500 mb-1">Total Responses</div>
          <div className="text-3xl font-bold">{stats.total}</div>
        </div>
        <div className="card">
          <div className="text-sm text-gray-500 mb-1">Average Score</div>
          <div className="text-3xl font-bold text-primary">{stats.average}</div>
        </div>
        <div className="card">
          <div className="text-sm text-gray-500 mb-1">Excellent (90+)</div>
          <div className="text-3xl font-bold text-green-600">{stats.excellent}</div>
        </div>
        <div className="card">
          <div className="text-sm text-gray-500 mb-1 flex items-center gap-1">
            <AlertTriangle className="w-4 h-4" />
            Critical Issues
          </div>
          <div className="text-3xl font-bold text-red-600">{stats.critical}</div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Score Distribution
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={scoreDistribution}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#0066FF" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search questions or responses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
          
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="input md:w-48"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={scoreFilter}
            onChange={(e) => setScoreFilter(e.target.value)}
            className="input md:w-48"
          >
            <option value="all">All Scores</option>
            <option value="excellent">Excellent (90+)</option>
            <option value="good">Good (70-89)</option>
            <option value="poor">Poor (&lt;50)</option>
            <option value="critical">Critical Issues</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold">Question</th>
                <th
                  className="px-4 py-3 text-left text-sm font-semibold cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                  onClick={() => toggleSort('overall_score')}
                >
                  <div className="flex items-center gap-1">
                    Score
                    {sortField === 'overall_score' &&
                      (sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />)}
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Category</th>
                <th
                  className="px-4 py-3 text-left text-sm font-semibold cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                  onClick={() => toggleSort('percentile')}
                >
                  <div className="flex items-center gap-1">
                    Percentile
                    {sortField === 'percentile' &&
                      (sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />)}
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold">Issues</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredResults.map((result) => (
                <tr
                  key={result.id}
                  onClick={() => onRowClick(result)}
                  className={`cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                    result.critical_issues ? 'bg-red-50 dark:bg-red-900/10' : ''
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="max-w-md truncate" title={result.question}>
                      {result.question}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className={`inline-flex items-center px-3 py-1 rounded-full font-semibold ${getScoreBgColor(result.overall_score)} ${getScoreColor(result.overall_score)}`}>
                      {result.overall_score.toFixed(1)}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {result.category && (
                      <span className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
                        {result.category}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {result.percentile !== null && result.percentile !== undefined ? (
                      <span className="text-sm">{result.percentile.toFixed(0)}th</span>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {result.critical_issues && (
                      <div className="flex items-center gap-1 text-red-600">
                        <AlertTriangle className="w-4 h-4" />
                        <span className="text-xs font-semibold">Critical</span>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredResults.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No results match your filters
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultsDashboard;