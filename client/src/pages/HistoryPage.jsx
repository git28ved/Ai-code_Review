import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import * as reviewAPI from '../api/review.api';
import {
  History,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Loader2,
  FileCode2,
  Code2,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Flame,
  Search,
  RefreshCcw,
  Plus,
} from 'lucide-react';

const SEVERITY_CONFIG = {
  high:   { badge: 'badge-high',   icon: <Flame size={11} />,         label: 'High' },
  medium: { badge: 'badge-medium', icon: <AlertTriangle size={11} />,  label: 'Medium' },
  low:    { badge: 'badge-low',    icon: <CheckCircle2 size={11} />,   label: 'Low' },
};

const LANG_COLOR = {
  javascript: 'text-yellow-400',
  typescript: 'text-blue-400',
  python:     'text-emerald-400',
};

function ReviewCard({ review, onDelete, deleting }) {
  const cfg = SEVERITY_CONFIG[review.overallSeverity] || SEVERITY_CONFIG.low;

  return (
    <div className="card-hover p-5 group animate-fade-in">
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="w-10 h-10 rounded-xl bg-surface-800 border border-surface-700 flex items-center justify-center flex-shrink-0 group-hover:border-brand-700/40 transition-colors">
          {review.sourceType === 'file' ? (
            <FileCode2 size={18} className="text-slate-400" />
          ) : (
            <Code2 size={18} className="text-slate-400" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`text-sm font-semibold ${LANG_COLOR[review.language] || 'text-slate-300'} capitalize`}>
              {review.language}
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-xs text-slate-500 capitalize">{review.sourceType}</span>
            {review.fileName && (
              <>
                <span className="text-slate-600">•</span>
                <span className="text-xs text-slate-400 font-mono truncate max-w-[120px]">{review.fileName}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 flex-wrap mt-2">
            <span className={cfg.badge}>
              {cfg.icon}
              {cfg.label}
            </span>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Calendar size={11} />
              {new Date(review.createdAt).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric',
                hour: '2-digit', minute: '2-digit',
              })}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <Link
            to={`/review/${review._id}`}
            id={`view-review-${review._id}`}
            className="btn-ghost text-xs px-3 py-1.5"
          >
            <Eye size={13} />
            View
          </Link>
          <button
            id={`delete-review-${review._id}`}
            onClick={() => onDelete(review._id)}
            disabled={deleting === review._id}
            className="btn-danger text-xs px-3 py-1.5"
          >
            {deleting === review._id
              ? <Loader2 size={13} className="animate-spin" />
              : <Trash2 size={13} />
            }
          </button>
        </div>
      </div>
    </div>
  );
}

export default function HistoryPage() {
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const fetchHistory = useCallback(async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await reviewAPI.getHistory(page, 10);
      setReviews(res.data.reviews);
      setPagination(res.data.pagination);
    } catch (err) {
      setError('Failed to load history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory(1);
  }, [fetchHistory]);

  const handleDelete = async (reviewId) => {
    if (!window.confirm('Delete this review permanently?')) return;
    setDeleting(reviewId);
    try {
      await reviewAPI.deleteReview(reviewId);
      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      setPagination((prev) => ({ ...prev, total: prev.total - 1 }));
    } catch {
      // ignore
    } finally {
      setDeleting(null);
    }
  };

  const filtered = reviews.filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      r.language?.toLowerCase().includes(q) ||
      r.fileName?.toLowerCase().includes(q) ||
      r.overallSeverity?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <History size={18} className="text-brand-400" />
            <h1 className="text-2xl font-bold text-slate-100">Review History</h1>
          </div>
          <p className="text-slate-400 text-sm">
            {pagination.total} review{pagination.total !== 1 ? 's' : ''} in total
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            id="refresh-history"
            onClick={() => fetchHistory(pagination.page)}
            className="btn-ghost"
          >
            <RefreshCcw size={14} />
            Refresh
          </button>
          <Link to="/dashboard" className="btn-primary">
            <Plus size={14} />
            New Review
          </Link>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
        <input
          id="history-search"
          type="text"
          placeholder="Filter by language, severity, filename…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input pl-10"
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-brand-400" />
        </div>
      ) : error ? (
        <div className="card p-8 text-center">
          <AlertTriangle size={32} className="text-amber-400 mx-auto mb-3" />
          <p className="text-slate-400">{error}</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <History size={40} className="text-slate-600 mx-auto mb-4" />
          <h3 className="text-slate-300 font-semibold mb-2">
            {search ? 'No matching reviews' : 'No reviews yet'}
          </h3>
          <p className="text-slate-500 text-sm mb-6">
            {search ? 'Try a different search term.' : 'Submit your first code review to get started.'}
          </p>
          {!search && (
            <Link to="/dashboard" className="btn-primary inline-flex">
              <Plus size={14} />
              Start a Review
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((review) => (
            <ReviewCard
              key={review._id}
              review={review}
              onDelete={handleDelete}
              deleting={deleting}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && !search && (
        <div className="flex items-center justify-center gap-3 mt-8">
          <button
            id="history-prev"
            onClick={() => fetchHistory(pagination.page - 1)}
            disabled={pagination.page <= 1 || loading}
            className="btn-secondary disabled:opacity-40"
          >
            <ChevronLeft size={15} />
            Prev
          </button>
          <span className="text-sm text-slate-400">
            Page <span className="text-slate-200 font-medium">{pagination.page}</span> of {pagination.pages}
          </span>
          <button
            id="history-next"
            onClick={() => fetchHistory(pagination.page + 1)}
            disabled={pagination.page >= pagination.pages || loading}
            className="btn-secondary disabled:opacity-40"
          >
            Next
            <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
