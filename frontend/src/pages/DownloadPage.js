import React from 'react';
import { motion } from 'framer-motion';
import { Download, FileArchive, CheckCircle, Book, Rocket } from 'lucide-react';

const DownloadPage = () => {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = '/paynex-complete-project.zip';
    link.download = 'paynex-complete-project.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen py-16 px-4 sm:px-6 lg:px-8" data-testid="download-page">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1
            className="text-4xl sm:text-5xl font-bold text-white mb-4"
            style={{ fontFamily: 'Outfit, sans-serif' }}
          >
            Download Paynex Source Code
          </h1>
          <p className="text-slate-400 text-lg">
            Complete project with all features, documentation, and setup tools
          </p>
        </motion.div>

        {/* Download Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-8 mb-8 shadow-2xl"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-blue-500/10 w-16 h-16 rounded-xl flex items-center justify-center">
              <FileArchive className="text-blue-500" size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">paynex-complete-project.zip</h2>
              <p className="text-slate-400">98 KB • 100+ files included</p>
            </div>
          </div>

          <button
            onClick={handleDownload}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white py-4 rounded-lg font-semibold text-lg transition-all hover:-translate-y-1 flex items-center justify-center gap-3 shadow-xl shadow-blue-500/20"
            data-testid="download-button"
          >
            <Download size={24} />
            Download Complete Project
          </button>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="bg-slate-950 rounded-lg p-4">
              <p className="text-slate-400 text-sm mb-1">MD5 Checksum</p>
              <p className="text-white text-xs font-mono break-all">
                d3489862558193db8b3299614d61b0a6
              </p>
            </div>
            <div className="bg-slate-950 rounded-lg p-4">
              <p className="text-slate-400 text-sm mb-1">File Size</p>
              <p className="text-white text-lg font-semibold">98 KB</p>
            </div>
          </div>
        </motion.div>

        {/* What's Included */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-8 mb-8"
        >
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <CheckCircle className="text-green-500" size={24} />
            What's Included
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              'Complete React frontend source',
              'FastAPI backend (optional)',
              '50+ Shadcn UI components',
              'Transaction simulator system',
              'Referral rewards system',
              'Toast notifications',
              'Transaction detail modals',
              'LocalStorage persistence',
              'Responsive design',
              'Dark theme with animations',
              'Installation scripts',
              'Complete documentation'
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 text-slate-300">
                <CheckCircle className="text-blue-500 flex-shrink-0" size={16} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Quick Start */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-8"
        >
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Rocket className="text-orange-500" size={24} />
            Quick Start
          </h3>
          <div className="space-y-4">
            <div className="bg-slate-950 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded">1</span>
                <p className="text-white font-semibold">Extract the ZIP file</p>
              </div>
              <code className="text-slate-400 text-sm block ml-8">
                unzip paynex-complete-project.zip
              </code>
            </div>

            <div className="bg-slate-950 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded">2</span>
                <p className="text-white font-semibold">Install dependencies</p>
              </div>
              <code className="text-slate-400 text-sm block ml-8">
                cd frontend && yarn install
              </code>
            </div>

            <div className="bg-slate-950 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded">3</span>
                <p className="text-white font-semibold">Start the application</p>
              </div>
              <code className="text-slate-400 text-sm block ml-8">
                yarn start
              </code>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
              <p className="text-blue-300 text-sm flex items-center gap-2">
                <Book size={16} />
                Full documentation included in PAYNEX_README.md and QUICKSTART.md
              </p>
            </div>
          </div>
        </motion.div>

        {/* Requirements */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center"
        >
          <p className="text-slate-500 text-sm">
            Requirements: Node.js v16+ • Yarn • Modern web browser
          </p>
          <p className="text-slate-600 text-xs mt-2">
            ⚠️ Demo application for demonstration purposes only
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default DownloadPage;