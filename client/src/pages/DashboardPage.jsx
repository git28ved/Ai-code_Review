import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { useAuth } from '../context/AuthContext';
import * as reviewAPI from '../api/review.api';
import {
  Code2,
  Upload,
  Play,
  FileCode2,
  AlertCircle,
  Loader2,
  ChevronDown,
  Sparkles,
  Zap,
} from 'lucide-react';

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript', ext: '.js' },
  { value: 'typescript', label: 'TypeScript', ext: '.ts' },
  { value: 'python', label: 'Python', ext: '.py' },
];

const SAMPLE_CODE = {
  javascript: `// Paste your JavaScript code here for review
function calculateTotal(items) {
  var total = 0
  for (var i = 0; i < items.length; i++) {
    total = total + items[i].price * items[i].qty
  }
  return total
}

function applyDiscount(total, discount) {
  if (discount == null) return total
  return total - (total * discount / 100)
}

console.log(calculateTotal([{price: 10, qty: 2}, {price: 5, qty: 3}]))
`,
  typescript: `// Paste your TypeScript code here for review
interface Product {
  id: number
  name: string
  price: number
  stock: number
}

function getAvailableProducts(products) {
  var result = []
  for (var i = 0; i < products.length; i++) {
    if (products[i].stock > 0) {
      result.push(products[i])
    }
  }
  return result
}
`,
  python: `# Paste your Python code here for review
import json

def calculate_stats(data):
    total = 0
    count = 0
    for item in data:
        total = total + item
        count = count + 1
    mean = total / count
    return {"mean": mean, "total": total, "count": count}

def process_file(filename):
    f = open(filename, 'r')
    data = json.load(f)
    result = calculate_stats(data)
    print(result)
    return result
`,
};

const TABS = [
  { id: 'paste', label: 'Paste Code', icon: Code2 },
  { id: 'upload', label: 'Upload File', icon: Upload },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [tab, setTab] = useState('paste');
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(SAMPLE_CODE.javascript);
  const [file, setFile] = useState(null);
  const [fileLanguage, setFileLanguage] = useState('javascript');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    if (!code || SAMPLE_CODE[language] === code) {
      setCode(SAMPLE_CODE[lang]);
    }
  };

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    const ext = selectedFile.name.split('.').pop().toLowerCase();
    const extMap = { js: 'javascript', ts: 'typescript', jsx: 'javascript', tsx: 'typescript', py: 'python' };
    if (extMap[ext]) setFileLanguage(extMap[ext]);
    setError('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFileSelect(dropped);
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      let res;
      if (tab === 'paste') {
        if (!code.trim()) {
          setError('Please enter some code to review.');
          setLoading(false);
          return;
        }
        res = await reviewAPI.submitSnippet({ code: code.trim(), language });
      } else {
        if (!file) {
          setError('Please select a file to upload.');
          setLoading(false);
          return;
        }
        const fd = new FormData();
        fd.append('file', file);
        fd.append('language', fileLanguage);
        res = await reviewAPI.submitFile(fd);
      }
      navigate(`/review/${res.data.review._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={16} className="text-brand-400" />
          <span className="text-sm text-brand-400 font-medium">{greeting()}, {user?.name?.split(' ')[0]}</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-100">New Code Review</h1>
        <p className="text-slate-400 text-sm mt-1">Submit your code and get instant AI-powered insights with static analysis</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 bg-surface-900 p-1 rounded-xl border border-surface-800 w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`tab-${id}`}
            onClick={() => { setTab(id); setError(''); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150
              ${tab === id
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-surface-800'
              }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main editor / upload */}
        <div className="lg:col-span-2">
          {tab === 'paste' ? (
            <div className="card overflow-hidden">
              {/* Editor header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-surface-800 bg-surface-900">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/70" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/70" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
                  </div>
                  <span className="text-xs text-slate-500 font-mono">code_review.{language === 'python' ? 'py' : language === 'typescript' ? 'ts' : 'js'}</span>
                </div>
                <div className="relative">
                  <select
                    id="paste-language-select"
                    value={language}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="appearance-none bg-surface-800 border border-surface-700 text-slate-300 text-xs px-3 py-1.5 pr-7 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-500 cursor-pointer"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.value} value={l.value}>{l.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
              </div>

              {/* Monaco Editor */}
              <Editor
                height="420px"
                language={language === 'typescript' ? 'typescript' : language === 'python' ? 'python' : 'javascript'}
                value={code}
                onChange={(val) => setCode(val || '')}
                theme="vs-dark"
                options={{
                  fontSize: 13,
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  lineNumbers: 'on',
                  padding: { top: 12, bottom: 12 },
                  renderLineHighlight: 'gutter',
                  smoothScrolling: true,
                  cursorSmoothCaretAnimation: 'on',
                  tabSize: 2,
                  wordWrap: 'on',
                }}
              />
            </div>
          ) : (
            <div className="card">
              {/* File upload zone */}
              <div
                id="file-drop-zone"
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-input').click()}
                className={`flex flex-col items-center justify-center p-12 cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-200
                  ${dragOver
                    ? 'border-brand-500 bg-brand-500/10'
                    : 'border-surface-700 hover:border-surface-600 bg-surface-900/50 hover:bg-surface-800/30'
                  }`}
              >
                <input
                  id="file-input"
                  type="file"
                  accept=".js,.ts,.jsx,.tsx,.py"
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files[0])}
                />

                {file ? (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-brand-600/20 border border-brand-600/30 flex items-center justify-center mb-4">
                      <FileCode2 size={28} className="text-brand-400" />
                    </div>
                    <p className="text-slate-100 font-semibold text-lg">{file.name}</p>
                    <p className="text-slate-400 text-sm mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                    <button
                      onClick={(e) => { e.stopPropagation(); setFile(null); }}
                      className="mt-3 text-xs text-slate-500 hover:text-red-400 transition-colors"
                    >
                      Remove file
                    </button>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-2xl bg-surface-800 border border-surface-700 flex items-center justify-center mb-4">
                      <Upload size={24} className="text-slate-400" />
                    </div>
                    <p className="text-slate-200 font-semibold text-lg">Drop your file here</p>
                    <p className="text-slate-400 text-sm mt-1">or click to browse</p>
                    <p className="text-xs text-slate-600 mt-3">Supports .js, .ts, .jsx, .tsx, .py — max 500 KB</p>
                  </>
                )}
              </div>

              {/* Language selector for file upload */}
              {file && (
                <div className="px-6 pb-6 pt-4 border-t border-surface-800">
                  <label className="label">Language</label>
                  <div className="flex gap-2 flex-wrap">
                    {LANGUAGES.map((l) => (
                      <button
                        key={l.value}
                        id={`file-lang-${l.value}`}
                        onClick={() => setFileLanguage(l.value)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all duration-150
                          ${fileLanguage === l.value
                            ? 'bg-brand-600/20 border-brand-600/50 text-brand-300'
                            : 'bg-surface-800 border-surface-700 text-slate-400 hover:text-slate-200'
                          }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-950/50 border border-red-800/50 text-red-400 text-sm mt-4 animate-slide-up">
              <AlertCircle size={15} className="flex-shrink-0" />
              {error}
            </div>
          )}
        </div>

        {/* Sidebar: submit + info */}
        <div className="flex flex-col gap-4">
          {/* Submit card */}
          <div className="card p-5">
            <button
              id="submit-review"
              onClick={handleSubmit}
              disabled={loading}
              className="btn-primary w-full justify-center py-3 text-base"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin" />
                  Analyzing…
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Play size={15} />
                  Run Review
                </span>
              )}
            </button>

            {loading && (
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Zap size={12} className="text-amber-400 animate-pulse" />
                  Running static analysis…
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Sparkles size={12} className="text-brand-400 animate-pulse" />
                  Getting AI insights…
                </div>
              </div>
            )}
          </div>

          {/* Info cards */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-200 mb-3">What we analyze</h3>
            <div className="space-y-2.5">
              {[
                { icon: '🐛', title: 'Bugs & Errors', desc: 'Logic errors and potential crashes' },
                { icon: '🔍', title: 'Code Smells', desc: 'Anti-patterns and bad practices' },
                { icon: '⚡', title: 'Performance', desc: 'Inefficiencies and optimizations' },
                { icon: '🔒', title: 'Security', desc: 'Vulnerabilities and risks' },
                { icon: '📝', title: 'Documentation', desc: 'Missing docs and naming issues' },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-2.5">
                  <span className="text-base leading-none mt-0.5">{item.icon}</span>
                  <div>
                    <p className="text-xs font-medium text-slate-300">{item.title}</p>
                    <p className="text-xs text-slate-500">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-200 mb-2">Supported languages</h3>
            <div className="flex flex-wrap gap-2">
              {['JavaScript', 'TypeScript', 'Python'].map((lang) => (
                <span key={lang} className="badge-info">{lang}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
