import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { analysisService } from '../services/resume.service';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts';
import { Upload, Search, TrendingUp, FileText, Brain, ArrowRight, Clock, Star } from 'lucide-react';
import ScoreRing from '../components/common/ScoreRing';

const StatCard = ({ icon: Icon, label, value, color = 'text-primary-400' }) => (
  <div className="card p-6">
    <div className="flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-sm text-slate-400">{label}</p>
      </div>
    </div>
  </div>
);

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analysisService.getStats()
      .then(res => setStats(res.data.stats))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const radarData = stats?.recentAnalyses?.slice(0, 1)?.[0] ? [
    { subject: 'Skills', A: stats.recentAnalyses[0]?.atsScore?.skillsMatch || 0 },
    { subject: 'Experience', A: stats.recentAnalyses[0]?.atsScore?.experienceMatch || 0 },
    { subject: 'Education', A: stats.recentAnalyses[0]?.atsScore?.educationMatch || 0 },
    { subject: 'Keywords', A: stats.recentAnalyses[0]?.atsScore?.keywordsMatch || 0 },
    { subject: 'Overall', A: stats.recentAnalyses[0]?.atsScore?.overall || 0 },
  ] : null;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-8 animate-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">{greeting}, {user?.name?.split(' ')[0]} 👋</h2>
          <p className="text-slate-400 mt-1">Here's your resume analysis overview</p>
        </div>
        <div className="flex gap-3">
          <Link to="/upload" className="btn-secondary flex items-center gap-2 text-sm">
            <Upload className="w-4 h-4" /> Upload
          </Link>
          <Link to="/analyze" className="btn-primary flex items-center gap-2 text-sm">
            <Search className="w-4 h-4" /> Analyze
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard icon={FileText} label="Resumes Uploaded" value={stats?.totalResumes ?? '—'} color="text-blue-400" />
        <StatCard icon={Brain} label="Analyses Run" value={stats?.totalAnalyses ?? '—'} color="text-primary-400" />
        <StatCard icon={TrendingUp} label="Avg ATS Score" value={stats?.avgScore ? `${stats.avgScore}%` : '—'} color="text-emerald-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
          <div className="space-y-3">
            {[
              { to: '/upload', icon: Upload, title: 'Upload a Resume', desc: 'PDF or DOCX, up to 5MB', color: 'text-blue-400' },
              { to: '/analyze', icon: Search, title: 'Analyze Against a Job', desc: 'Get your ATS score and AI feedback', color: 'text-primary-400' },
              { to: '/history', icon: Clock, title: 'View Past Analyses', desc: 'Review previous results', color: 'text-amber-400' },
            ].map(({ to, icon: Icon, title, desc, color }) => (
              <Link key={to} to={to}
                className="flex items-center gap-4 p-4 bg-slate-800/50 hover:bg-slate-800 rounded-xl transition-all group">
                <div className={`w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center ${color} group-hover:scale-110 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-200">{title}</p>
                  <p className="text-xs text-slate-500">{desc}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 group-hover:translate-x-1 transition-all" />
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Analyses or Radar Chart */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Recent Analyses</h3>
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <div className="w-8 h-8 border-2 border-slate-700 border-t-primary-500 rounded-full animate-spin" />
            </div>
          ) : stats?.recentAnalyses?.length > 0 ? (
            <div className="space-y-3">
              {stats.recentAnalyses.map((a) => (
                <Link key={a._id} to={`/analysis/${a._id}`}
                  className="flex items-center gap-4 p-3 bg-slate-800/50 hover:bg-slate-800 rounded-xl transition-all group">
                  <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold" style={{
                      color: a.atsScore?.overall >= 80 ? '#10b981' : a.atsScore?.overall >= 60 ? '#6366f1' : '#f59e0b'
                    }}>
                      {a.atsScore?.overall || 0}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{a.resume?.originalName}</p>
                    <p className="text-xs text-slate-500">{new Date(a.createdAt).toLocaleDateString()}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 flex-shrink-0" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-center">
              <Star className="w-10 h-10 text-slate-700 mb-3" />
              <p className="text-slate-400 text-sm">No analyses yet</p>
              <Link to="/analyze" className="text-primary-400 text-sm mt-2 hover:underline">Run your first analysis →</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
