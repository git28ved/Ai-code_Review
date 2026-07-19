import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import * as reviewAPI from '../api/review.api';
import Editor from '@monaco-editor/react';
import {
  ArrowLeft,
  Bug,
  Flame,
  Zap,
  Shield,
  FileText,
  RefreshCcw,
  Trash2,
  ChevronDown,
  ChevronUp,
  Code2,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  Wrench,
  BookOpen,
  Lightbulb,
} from 'lucide-react';

const CATEGORY_CONFIG = {
  bugs:                  { icon: Bug,       label: 'Bugs',                color: 'text-red-400',    bg: 'bg-red-950/40',    border: 'border-red-800/40' },
  codeSmells:            { icon: Flame,     label: 'Code Smells',         color: 'text-amber-400',  bg: 'bg-amber-950/40',  border: 'border-amber-800/40' },
  performanceNotes:      { icon: Zap,       label: 'Performance',         color: 'text-yellow-400', bg: 'bg-yellow-950/40', border: 'border-yellow-800/40' },
  namingIssues:          { icon: FileText,  label: 'Naming Issues',       color: 'text-blue-400',   bg: 'bg-blue-950/40',   border: 'border-blue-800/40' },
  suggestions:           { icon: Lightbulb, label: 'Suggestions',         color: 'text-emerald-400',bg: 'bg-emerald-950/40',border: 'border-emerald-800/40' },
  refactoringSuggestions:{ icon: Wrench,    label: 'Refactoring',         color: 'text-purple-400', bg: 'bg-purple-950/40', border: 'border-purple-800/40' },
};

const SEVERITY_BADGE = {
  high:   'badge-high',
  medium: 'badge-medium',
  low:    'badge-low',
  error:  'badge-high',
  warning:'badge-medium',
  info:   'badge-info',
};

const SEVERITY_ICON = {
  high:    <Flame size={12} />,
  medium:  <AlertTriangle size={12} />,
  low:     <CheckCircle2 size={12} />,
  error:   <Flame size={12} />,
  warning: <AlertTriangle size={12} />,
  info:    <Info size={12} />,
};

function CollapsibleSection({ title, icon: Icon, color, bg, border, items, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  if (!items || items.length === 0) return null;

  return (
    <div className={`rounded-xl border ${border} overflow-hidden`}>
      <button
        onClick={() => setOpen((v) => !v)}
        className={`w-full flex items-center justify-between px-4 py-3 ${bg} transition-colors hover:brightness-110`}
      >
        <div className="flex items-center gap-2">
          <Icon size={15} className={color} />
          <span className={`text-sm font-semibold ${color}`}>{title}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${bg} ${color} border ${border} font-mono`}>
            {items.length}
          </span>
        </div>
        {open ? <ChevronUp size={15} className="text-slate-400" /> : <ChevronDown size={15} className="text-slate-400" />}
      </button>

      {open && (
        <div className="divide-y divide-surface-800/50">
          {items.map((item, i) => (
            <div key={i} className="px-4 py-3 bg-surface-900/50">
              <p className="text-sm text-slate-200 leading-relaxed">{typeof item === 'string' ? item : item.message || JSON.stringify(item)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StaticIssueRow({ issue }) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 hover:bg-surface-800/30 transition-colors">
      <div className={`${SEVERITY_BADGE[issue.severity] || 'badge-info'} flex-shrink-0`}>
        {SEVERITY_ICON[issue.severity]}
        {issue.severity}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          {issue.line > 0 && (
            <span className="text-xs font-mono text-slate-500">Line {issue.line}</span>
          )}
          {issue.rule && (
            <span className="text-xs font-mono text-brand-400/70">{issue.rule}</span>
          )}
        </div>
        <p className="text-sm text-slate-300">{issue.message}</p>
      </div>
    </div>
  );
}

export default function ReviewDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [showCode, setShowCode] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await reviewAPI.getReview(id);
        setReview(res.data.review);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load review.');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this review permanently?')) return;
    setDeleting(true);
    try {
      await reviewAPI.deleteReview(id);
      navigate('/history');
    } catch {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={24} className="animate-spin text-brand-400" />
      </div>
    );
  }

  if (error || !review) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <div className="card p-8 text-center">
          <AlertTriangle size={40} className="text-amber-400 mx-auto mb-3" />
          <p className="text-slate-300">{error || 'Review not found.'}</p>
          <Link to="/history" className="btn-secondary mt-4 inline-flex">Back to History</Link>
        </div>
      </div>
    );
  }

  const { aiReview, staticAnalysis, language, code, createdAt, overallSeverity, sourceType, fileName } = review;
  const severityMap = { high: 'badge-high', medium: 'badge-medium', low: 'badge-low' };

  const totalIssues = (aiReview?.bugs?.length || 0) +
    (aiReview?.codeSmells?.length || 0) +
    (aiReview?.performanceNotes?.length || 0) +
    (aiReview?.namingIssues?.length || 0) +
    (aiReview?.suggestions?.length || 0);

  return (
    <div className="p-6 max-w-5xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-start gap-4 mb-6">
        <button onClick={() => navigate(-1)} className="btn-ghost mt-0.5">
          <ArrowLeft size={16} />
          Back
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-bold text-slate-100">
              {fileName || `${language} snippet`}
            </h1>
            <span className={`${severityMap[overallSeverity]} text-xs`}>
              {SEVERITY_ICON[overallSeverity]}
              {overallSeverity} severity
            </span>
            <span className="badge-info capitalize">{language}</span>
            <span className="text-xs text-slate-500 capitalize">{sourceType}</span>
          </div>
          <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-500">
            <Clock size={12} />
            {new Date(createdAt).toLocaleString()}
          </div>
        </div>
        <button
          id="delete-review"
          onClick={handleDelete}
          disabled={deleting}
          className="btn-danger ml-auto"
        >
          {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
          Delete
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'AI Issues', value: totalIssues, icon: Bug, color: 'text-red-400' },
          { label: 'Static Issues', value: staticAnalysis?.length || 0, icon: Code2, color: 'text-amber-400' },
          { label: 'Complexity', value: aiReview?.complexity ? '~' + aiReview.complexity.split(' ').slice(0,2).join(' ') : 'N/A', icon: Zap, color: 'text-brand-400', small: true },
          { label: 'Refactoring', value: aiReview?.refactoringSuggestions?.length || 0, icon: Wrench, color: 'text-purple-400' },
        ].map((stat) => (
          <div key={stat.label} className="card p-4">
            <div className="flex items-center gap-2 mb-1">
              <stat.icon size={14} className={stat.color} />
              <span className="text-xs text-slate-500">{stat.label}</span>
            </div>
            <p className={`font-bold text-slate-100 ${stat.small ? 'text-sm' : 'text-2xl'}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: AI Review */}
        <div className="lg:col-span-2 space-y-4">
          {/* Summary */}
          {aiReview?.summary && (
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-3">
                <BookOpen size={15} className="text-brand-400" />
                <h2 className="section-title text-base">AI Summary</h2>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed">{aiReview.summary}</p>
            </div>
          )}

          {/* Complexity */}
          {aiReview?.complexity && (
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-2">
                <Zap size={15} className="text-yellow-400" />
                <h2 className="section-title text-base">Complexity Analysis</h2>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed">{aiReview.complexity}</p>
            </div>
          )}

          {/* AI categories */}
          {Object.entries(CATEGORY_CONFIG).map(([key, config]) => {
            const items = aiReview?.[key];
            if (!items?.length) return null;
            return (
              <CollapsibleSection
                key={key}
                title={config.label}
                icon={config.icon}
                color={config.color}
                bg={config.bg}
                border={config.border}
                items={items}
              />
            );
          })}

          {/* Documentation quality */}
          {aiReview?.documentation && (
            <div className="card p-5">
              <div className="flex items-center gap-2 mb-2">
                <FileText size={15} className="text-slate-400" />
                <h2 className="section-title text-base">Documentation Quality</h2>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed">{aiReview.documentation}</p>
            </div>
          )}
        </div>

        {/* Right: Static analysis + Code */}
        <div className="space-y-4">
          {/* Static analysis */}
          <div className="card overflow-hidden">
            <div className="px-4 py-3 border-b border-surface-800 bg-surface-900 flex items-center gap-2">
              <RefreshCcw size={14} className="text-slate-400" />
              <span className="text-sm font-semibold text-slate-200">Static Analysis</span>
              <span className="ml-auto text-xs text-slate-500 font-mono">{staticAnalysis?.length || 0} issues</span>
            </div>
            {staticAnalysis?.length > 0 ? (
              <div className="divide-y divide-surface-800/50 max-h-80 overflow-y-auto scrollbar-thin">
                {staticAnalysis.map((issue, i) => (
                  <StaticIssueRow key={i} issue={issue} />
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 px-4 py-6 text-sm text-slate-500">
                <CheckCircle2 size={16} className="text-emerald-500" />
                No static issues found
              </div>
            )}
          </div>

          {/* Source code */}
          <div className="card overflow-hidden">
            <button
              onClick={() => setShowCode((v) => !v)}
              className="w-full flex items-center justify-between px-4 py-3 border-b border-surface-800 bg-surface-900 hover:bg-surface-800/60 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Code2 size={14} className="text-slate-400" />
                <span className="text-sm font-semibold text-slate-200">Source Code</span>
              </div>
              {showCode ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
            </button>
            {showCode && (
              <Editor
                height="300px"
                language={language === 'python' ? 'python' : language === 'typescript' ? 'typescript' : 'javascript'}
                value={code}
                theme="vs-dark"
                options={{
                  readOnly: true,
                  fontSize: 12,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  lineNumbers: 'on',
                  padding: { top: 8 },
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              />
            )}
          </div>

          {/* New review button */}
          <Link to="/dashboard" className="btn-primary w-full justify-center">
            <RefreshCcw size={14} />
            New Review
          </Link>
        </div>
      </div>
    </div>
  );
}
