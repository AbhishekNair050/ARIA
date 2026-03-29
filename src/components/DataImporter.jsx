import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Papa from 'papaparse';
import { Upload, X, Database, Check, FileSpreadsheet, AlertCircle, Sparkles } from 'lucide-react';
import { useCRM } from '../context/CRMProvider';

export function DataImporter({ onClose }) {
  const { importData } = useCRM();
  const [dataPayload, setDataPayload] = useState({ accounts: [], deals: [], contacts: [], signals: [] });
  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [dragActive, setDragActive] = useState(null);

  const handleFileUpload = (e, type) => {
    const file = e.target.files?.[0] || e.dataTransfer?.files?.[0];
    if (!file) return;
    
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsed = results.data;
        setDataPayload(prev => ({ ...prev, [type]: parsed }));
      },
      error: (err) => {
        alert("Error parsing CSV: " + err.message);
      }
    });
  };

  const handleDrag = (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(type);
    } else if (e.type === 'dragleave') {
      setDragActive(null);
    }
  };

  const handleDrop = (e, type) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(null);
    handleFileUpload(e, type);
  };

  const handleImport = () => {
    setIsProcessing(true);
    setTimeout(() => {
      importData(dataPayload);
      setIsProcessing(false);
      setSuccess(true);
      setTimeout(onClose, 1500);
    }, 800);
  };

  const totalRecords = Object.values(dataPayload).reduce((sum, arr) => sum + arr.length, 0);

  const uploadBoxes = [
    { type: 'accounts', title: 'Accounts', description: 'Companies & Organizations', icon: '🏢', color: 'indigo' },
    { type: 'deals', title: 'Deals', description: 'Active Opportunities', icon: '💰', color: 'emerald' },
    { type: 'contacts', title: 'Contacts', description: 'People & Stakeholders', icon: '👥', color: 'sky' },
    { type: 'signals', title: 'Signals', description: 'Activity & Events', icon: '📊', color: 'amber' },
  ];

  const colorClasses = {
    indigo: { bg: 'bg-indigo-50 dark:bg-indigo-900/30', border: 'border-indigo-200 dark:border-indigo-800', text: 'text-indigo-600 dark:text-indigo-400', ring: 'ring-indigo-500/20' },
    emerald: { bg: 'bg-emerald-50 dark:bg-emerald-900/30', border: 'border-emerald-200 dark:border-emerald-800', text: 'text-emerald-600 dark:text-emerald-400', ring: 'ring-emerald-500/20' },
    sky: { bg: 'bg-sky-50 dark:bg-sky-900/30', border: 'border-sky-200 dark:border-sky-800', text: 'text-sky-600 dark:text-sky-400', ring: 'ring-sky-500/20' },
    amber: { bg: 'bg-amber-50 dark:bg-amber-900/30', border: 'border-amber-200 dark:border-amber-800', text: 'text-amber-600 dark:text-amber-400', ring: 'ring-amber-500/20' },
  };

  const renderUploadBox = (config) => {
    const { type, title, description, icon, color } = config;
    const isLoaded = dataPayload[type].length > 0;
    const isDragging = dragActive === type;
    const colors = colorClasses[color];
    
    return (
      <motion.div
        key={type}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: uploadBoxes.indexOf(config) * 0.1 }}
        onDragEnter={(e) => handleDrag(e, type)}
        onDragLeave={(e) => handleDrag(e, type)}
        onDragOver={(e) => handleDrag(e, type)}
        onDrop={(e) => handleDrop(e, type)}
        className={`relative p-6 border-2 border-dashed rounded-2xl transition-all duration-300 cursor-pointer group ${
          isLoaded 
            ? `${colors.bg} ${colors.border} ${colors.ring} ring-4` 
            : isDragging 
              ? `${colors.bg} ${colors.border} scale-[1.02]` 
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800'
        }`}
      >
        <input 
          type="file" 
          accept=".csv" 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
          onChange={(e) => handleFileUpload(e, type)} 
        />
        
        <div className="flex flex-col items-center justify-center text-center relative z-0">
          <motion.div 
            animate={isLoaded ? { scale: [1, 1.1, 1] } : {}}
            className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 text-3xl shadow-lg ${
              isLoaded ? colors.bg : 'bg-slate-100 dark:bg-slate-700'
            }`}
          >
            {isLoaded ? <Check className={`w-8 h-8 ${colors.text}`} /> : icon}
          </motion.div>
          
          <h3 className={`text-lg font-semibold mb-1 ${isLoaded ? colors.text : 'text-slate-800 dark:text-slate-200'}`}>
            {title}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{description}</p>
          
          {isLoaded ? (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${colors.bg} ${colors.text} font-semibold text-sm`}
            >
              <FileSpreadsheet size={14} />
              {dataPayload[type].length} records loaded
            </motion.div>
          ) : (
            <div className="text-sm font-medium text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">
              Drop CSV or click to browse
            </div>
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        />
        
        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-white to-slate-50 dark:from-slate-900 dark:to-slate-800">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <Database className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Import CRM Data</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Upload your data in CSV format</p>
              </div>
            </div>
            <button 
              onClick={onClose} 
              className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center transition-colors group"
            >
              <X className="w-5 h-5 text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto flex-1">
            <div className="grid grid-cols-2 gap-4">
              {uploadBoxes.map(renderUploadBox)}
            </div>
            
            {/* Instructions */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-6 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 border border-indigo-100 dark:border-indigo-800 rounded-2xl p-5"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center flex-shrink-0">
                  <Sparkles size={16} className="text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-indigo-900 dark:text-indigo-200 mb-2">Quick Tips</h4>
                  <ul className="text-xs text-indigo-700/80 dark:text-indigo-300/80 space-y-1.5">
                    <li className="flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-indigo-400" />
                      Export your CRM data as CSV with column headers matching expected fields
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-indigo-400" />
                      Risk scores should be numeric values between 0-100
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-indigo-400" />
                      You can import any combination of data types — ARIA will merge them intelligently
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <AlertCircle size={14} />
              <span>{totalRecords > 0 ? `${totalRecords} total records ready` : 'No data selected'}</span>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={onClose} 
                className="px-5 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleImport}
                disabled={isProcessing || success || totalRecords === 0}
                className={`px-6 py-2.5 text-sm font-semibold rounded-xl transition-all flex items-center gap-2 ${
                  success 
                    ? 'bg-emerald-500 text-white' 
                    : totalRecords > 0 
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                }`}
              >
                {isProcessing ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                    />
                    Importing...
                  </>
                ) : success ? (
                  <>
                    <Check size={16} />
                    Success!
                  </>
                ) : (
                  <>
                    <Upload size={16} />
                    Import Data
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
