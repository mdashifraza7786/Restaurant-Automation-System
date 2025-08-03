"use client";

import React, { useState, useEffect } from 'react';
import { FaBox, FaChartLine, FaCalendarAlt, FaDownload, FaFilter, FaHistory } from 'react-icons/fa';
import axios from 'axios';
import { Bars } from 'react-loader-spinner';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, CartesianGrid, Legend
} from 'recharts';

// Inventory items that can be forecasted
const INVENTORY_ITEMS = [
  "Chicken", "Rice", "Spices", "Sugar", "Potatoes", "Milk", 
  "Flour", "Oil", "Tomatoes", "Onions", "Eggs"
];

// Time period options
const TIME_PERIODS = [
  { value: 7, label: '7 Days' },
  { value: 14, label: '14 Days' },
  { value: 30, label: '30 Days' },
  { value: 60, label: '60 Days' }
];

const InventoryForecastPage: React.FC = () => {
  const [selectedItem, setSelectedItem] = useState(INVENTORY_ITEMS[0]);
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(false);
  const [forecast, setForecast] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedView, setSelectedView] = useState<'chart' | 'table'>('chart');
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    document.title = "Inventory Forecast";
    fetchHistoricalData();
  }, []);

  const fetchHistoricalData = async () => {
    setLoadingHistory(true);
    try {
      // This would be replaced with your actual API endpoint
      const response = await axios.get('/api/inventory/forecast');
      if (response.data.success) {
        setHistoryData(response.data.data);
      }
    } catch (err) {
      console.error("Error fetching historical data:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleFetch = async () => {
    setLoading(true);
    setError(null);
    try {
      // Replace with your actual forecast API endpoint
      const res = await axios.get(
        `https://rms-16w6.onrender.com/forecast?item=${encodeURIComponent(selectedItem)}&days=${days}`
      );
      setForecast(res.data);
    } catch (err: any) {
      setError("Failed to fetch forecast data. Please try again.");
      console.error("Forecast API error:", err);
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    if (!forecast.length) return;
    
    const headers = ['Date', 'Predicted Value', 'Lower Bound', 'Upper Bound'];
    const csvData = [
      headers.join(','),
      ...forecast.map(item => [
        item["forecasted date"]?.slice(0, 10),
        item["predicted value"].toFixed(2),
        item["yhat_lower"].toFixed(2),
        item["yhat_upper"].toFixed(2)
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${selectedItem}_forecast_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="container mx-auto px-6 pt-4 pb-8">
      <div className="py-4">
        <div className="flex items-center gap-3">
          
          <h1 className="text-xl font-semibold text-gray-800">Inventory Forecast</h1>
        </div>
        <p className="text-gray-600 mt-1 ml-13">
          Predict inventory needs based on historical usage patterns
        </p>
      </div>

      {/* Controls Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-center mb-4">
          <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center mr-3">
            <FaFilter className="text-blue-600" size={16} />
          </div>
          <h2 className="text-lg font-semibold text-gray-800">Forecast Parameters</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Item</label>
            <select
              value={selectedItem}
              onChange={(e) => setSelectedItem(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
            >
              {INVENTORY_ITEMS.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Forecast Period</label>
            <div className="flex flex-wrap gap-2">
              {TIME_PERIODS.map(period => (
                <button
                  key={period.value}
                  onClick={() => setDays(period.value)}
                  className={`px-3 py-1.5 text-sm rounded-lg transition ${
                    days === period.value
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {period.label}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={handleFetch}
              disabled={loading}
              className="bg-primary hover:bg-primary/90 text-white font-medium px-6 py-2.5 rounded-lg transition-colors duration-200 shadow-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FaChartLine size={16} />
              <span>{loading ? "Generating..." : "Generate Forecast"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Section */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex justify-center items-center py-20">
          <Bars height="50" width="50" color="#25476A" ariaLabel="loading-indicator" />
        </div>
      ) : error ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="bg-red-50 text-red-600 p-4 rounded-lg text-center">
            {error}
          </div>
        </div>
      ) : forecast.length > 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                <FaChartLine className="mr-2 text-primary" /> {selectedItem} Forecast ({days} Days)
              </h2>
              <div className="flex gap-2">
                <div className="flex rounded-lg overflow-hidden border border-gray-200">
                  <button
                    onClick={() => setSelectedView('chart')}
                    className={`px-3 py-1.5 text-sm font-medium ${
                      selectedView === 'chart' ? 'bg-primary text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    Chart
                  </button>
                  <button
                    onClick={() => setSelectedView('table')}
                    className={`px-3 py-1.5 text-sm font-medium ${
                      selectedView === 'table' ? 'bg-primary text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    Table
                  </button>
                </div>
                <button 
                  onClick={downloadCSV}
                  className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-sm font-medium"
                >
                  <FaDownload size={14} />
                  Export CSV
                </button>
              </div>
            </div>

            {selectedView === 'chart' ? (
              <div className="bg-gray-50 p-4 rounded-lg">
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={forecast} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="forecasted date" 
                      tickFormatter={(d: any) => d.slice(5, 10)}
                      stroke="#6b7280"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis 
                      stroke="#6b7280"
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        borderRadius: '0.5rem',
                        border: '1px solid #e5e7eb',
                        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
                      }}
                      formatter={(value: any) => [`${parseFloat(value).toFixed(2)}`, '']}
                      labelFormatter={(label) => `Date: ${label.slice(0, 10)}`}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="yhat_upper"
                      stroke="#25476A"
                      fill="#25476A"
                      fillOpacity={0.1}
                      name="Upper Bound"
                    />
                    <Area
                      type="monotone"
                      dataKey="yhat_lower"
                      stroke="#25476A"
                      fill="#25476A"
                      fillOpacity={0.1}
                      name="Lower Bound"
                    />
                    <Line
                      type="monotone"
                      dataKey="predicted value"
                      stroke="#25476A"
                      strokeWidth={2}
                      dot={{ r: 4, strokeWidth: 2 }}
                      name="Predicted"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Predicted Value</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lower Bound</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Upper Bound</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Range</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {forecast.map((row, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {row["forecasted date"]?.slice(0, 10)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {row["predicted value"].toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {row["yhat_lower"].toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {row["yhat_upper"].toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {(row["yhat_upper"] - row["yhat_lower"]).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* Historical Data Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-6">
        <div className="p-6 border-b border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center">
              <FaHistory className="mr-2 text-primary" /> Historical Usage Data
            </h2>
          </div>

          {loadingHistory ? (
            <div className="flex justify-center items-center py-12">
              <Bars height="50" width="50" color="#25476A" ariaLabel="loading-indicator" />
            </div>
          ) : historyData.length === 0 ? (
            <div className="bg-gray-50 p-8 rounded-lg text-center text-gray-500">
              No historical data available
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {historyData.slice(0, 5).map((item) => (
                    <tr key={item.order_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.order_id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.order_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.quantity}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.unit}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{item.price.toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">₹{item.total_amount.toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(item.date).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {historyData.length > 5 && (
                <div className="p-4 text-center">
                  <span className="text-sm text-gray-500">Showing 5 of {historyData.length} records</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryForecastPage;