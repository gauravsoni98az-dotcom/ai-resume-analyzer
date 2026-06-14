import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { analysisService } from '../services/resume.service';
import { Brain, Trash2, Eye, TrendingUp, Calendar, Search } from 'lucide-react';
import toast from 'react-hot-toast';

const getScoreColor = (score) => {
  if (score >= 80) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
  if (score >= 60) return 'text-primary-400 bg-primary-500/10 border-primary-500/20';
  if (score >= 40) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
  return 'text-red-400 bg-red-500/10 border-red-500/20';
};

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    analysisService.getAll()
      .then(res => setAnalyses(res.data.analyses || []))
      .catch(() => toast.error('Failed to load history'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this analysis?')) return;
    setDeleting(id);
    try {
      await analysisService.delete(id);
      setAnalyses(prev => prev.filter(a => a._id !== id));
      toast.success('Analysis deleted');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Analysis History</h2>
          <p className="text-slate-400 mt-1">{analyses.length} analysis{analyses.length !== 1 ? 'es' : ''} total</p>
        </div>
        <Link to="/analyze" className="btn-primary flex items-center gap-2">
          <Search className="w-4 h-4" /> New Analysis
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-slate-700 border-t-primary-500 rounded-full animate-spin" />
        </div>
      ) : analyses.length === 0 ? (
        <div className="card p-16 text-center">
          <Brain className="w-14 h-14 text-slate-700 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-300 mb-2">No analyses yet</h3>
          <p className="text-slate-500 text-sm mb-6">Run your first AI analysis to see results here</p>
          <Link to="/analyze" className="btn-primary inline-flex items-center gap-2">
            <Brain className="w-4 h-4" /> Analyze a Resume
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {analyses.map(analysis => (
            <div key={analysis._id} className="card p-5 flex items-center gap-4 hover:border-slate-700 transition-colors">
              {/* Score Badge */}
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 border ${getScoreColor(analysis.atsScore?.overall || 0)}`}>
                <div className="text-center">
                  <p className="text-lg font-bold leading-none">{analysis.atsScore?.overall || 0}</p>
                  <p className="text-xs opacity-70">ATS</p>
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-200 truncate">
                  {analysis.resume?.originalName || 'Unknown Resume'}
                </p>
                {analysis.jobTitle && (
                  <p className="text-sm text-primary-400 truncate mt-0.5">{analysis.jobTitle}</p>
                )}
                <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(analysis.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex items-center gap-2">
                    {[
                      { label: 'Skills', val: analysis.atsScore?.skillsMatch },
                      { label: 'Exp', val: analysis.atsScore?.experienceMatch },
                      { label: 'Keys', val: analysis.atsScore?.keywordsMatch },
                    ].map(({ label, val }) => (
                      <span key={label} className="px-1.5 py-0.5 bg-slate-800 rounded text-xs">
                        {label}: {val || 0}%
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <Link
                  to={`/analysis/${analysis._id}`}
                  className="btn-secondary text-sm flex items-center gap-1.5 py-2 px-3"
                >
                  <Eye className="w-3.5 h-3.5" /> View
                </Link>
                <button
                  onClick={() => handleDelete(analysis._id)}
                  disabled={deleting === analysis._id}
                  className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  {deleting === analysis._id
                    ? <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                    : <Trash2 className="w-4 h-4" />
                  }
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
