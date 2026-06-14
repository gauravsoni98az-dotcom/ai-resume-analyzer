import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { analysisService } from '../services/resume.service';
import ScoreRing from '../components/common/ScoreRing';
import ScoreBar from '../components/common/ScoreBar';
import {
  CheckCircle, XCircle, AlertTriangle, Lightbulb, MessageSquare,
  Target, Layers, GraduationCap, Key, ArrowLeft, Download, RefreshCw
} from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';
import toast from 'react-hot-toast';

const Section = ({ icon: Icon, title, children, color = 'text-primary-400' }) => (
  <div className="card p-6">
    <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
      <Icon className={`w-5 h-5 ${color}`} />
      {title}
    </h3>
    {children}
  </div>
);

const Tag = ({ children, variant = 'default' }) => {
  const styles = {
    default: 'bg-slate-800 text-slate-300 border-slate-700',
    green: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    red: 'bg-red-500/10 text-red-400 border-red-500/20',
    blue: 'bg-primary-500/10 text-primary-400 border-primary-500/20',
  };
  return (
    <span className={`badge border ${styles[variant]}`}>{children}</span>
  );
};

export default function AnalysisResultPage() {
  const { id } = useParams();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analysisService.getById(id)
      .then(res => setAnalysis(res.data.analysis))
      .catch(() => toast.error('Failed to load analysis'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownload = () => {
    if (!analysis) return;
    const content = `
AI RESUME ANALYSIS REPORT
Generated: ${new Date().toLocaleDateString()}
Resume: ${analysis.resume?.originalName}
${analysis.jobTitle ? `Job Title: ${analysis.jobTitle}` : ''}

═══════════════════════════════════
ATS SCORES
═══════════════════════════════════
Overall Score:       ${analysis.atsScore.overall}/100
Skills Match:        ${analysis.atsScore.skillsMatch}/100
Experience Match:    ${analysis.atsScore.experienceMatch}/100
Education Match:     ${analysis.atsScore.educationMatch}/100
Keywords Match:      ${analysis.atsScore.keywordsMatch}/100

═══════════════════════════════════
SUMMARY
═══════════════════════════════════
${analysis.aiAnalysis?.summary}

═══════════════════════════════════
STRENGTHS
═══════════════════════════════════
${analysis.aiAnalysis?.strengths?.map((s, i) => `${i + 1}. ${s}`).join('\n')}

═══════════════════════════════════
WEAKNESSES
═══════════════════════════════════
${analysis.aiAnalysis?.weaknesses?.map((w, i) => `${i + 1}. ${w}`).join('\n')}

═══════════════════════════════════
MISSING SKILLS
═══════════════════════════════════
${analysis.aiAnalysis?.missingSkills?.join(', ')}

═══════════════════════════════════
IMPROVEMENT SUGGESTIONS
═══════════════════════════════════
${analysis.aiAnalysis?.improvementSuggestions?.map((s, i) => `${i + 1}. ${s}`).join('\n')}

═══════════════════════════════════
INTERVIEW PREPARATION TIPS
═══════════════════════════════════
${analysis.aiAnalysis?.interviewTips?.map((t, i) => `${i + 1}. ${t}`).join('\n')}

═══════════════════════════════════
MATCHED KEYWORDS
═══════════════════════════════════
${analysis.matchedKeywords?.join(', ')}

═══════════════════════════════════
MISSING KEYWORDS
═══════════════════════════════════
${analysis.missingKeywords?.join(', ')}
    `.trim();

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resume-analysis-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Report downloaded!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-slate-700 border-t-primary-500 rounded-full animate-spin mx-auto" />
          <p className="text-slate-400 text-sm">Loading analysis...</p>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-400">Analysis not found.</p>
        <Link to="/history" className="text-primary-400 mt-2 inline-block">← Back to history</Link>
      </div>
    );
  }

  const { atsScore, aiAnalysis, matchedKeywords, missingKeywords, resume } = analysis;

  const radarData = [
    { subject: 'Skills', score: atsScore.skillsMatch },
    { subject: 'Experience', score: atsScore.experienceMatch },
    { subject: 'Education', score: atsScore.educationMatch },
    { subject: 'Keywords', score: atsScore.keywordsMatch },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link to="/history" className="text-sm text-slate-400 hover:text-slate-200 flex items-center gap-1 mb-2">
            <ArrowLeft className="w-4 h-4" /> Back to history
          </Link>
          <h2 className="text-2xl font-bold text-white">Analysis Results</h2>
          <p className="text-slate-400 text-sm mt-1">
            {resume?.originalName}
            {analysis.jobTitle && <span className="text-slate-500"> · {analysis.jobTitle}</span>}
          </p>
        </div>
        <button onClick={handleDownload} className="btn-secondary flex items-center gap-2 self-start sm:self-auto">
          <Download className="w-4 h-4" /> Download Report
        </button>
      </div>

      {/* Score Overview */}
      <div className="card p-6">
        <div className="flex flex-col lg:flex-row items-center gap-8">
          {/* Main Score Ring */}
          <div className="flex-shrink-0">
            <ScoreRing score={atsScore.overall} size={160} label="Overall ATS Score" />
          </div>
          {/* Score Bars */}
          <div className="flex-1 w-full space-y-4">
            <ScoreBar label="Skills Match" score={atsScore.skillsMatch} icon={Target} />
            <ScoreBar label="Experience Match" score={atsScore.experienceMatch} icon={Layers} />
            <ScoreBar label="Education Match" score={atsScore.educationMatch} icon={GraduationCap} />
            <ScoreBar label="Keywords Match" score={atsScore.keywordsMatch} icon={Key} />
          </div>
          {/* Radar Chart */}
          <div className="hidden xl:block w-48 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Summary */}
      {aiAnalysis?.summary && (
        <div className="card p-6">
          <h3 className="text-base font-semibold text-white mb-3">📋 Candidate Summary</h3>
          <p className="text-slate-300 leading-relaxed">{aiAnalysis.summary}</p>
        </div>
      )}

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Section icon={CheckCircle} title="Strengths" color="text-emerald-400">
          <ul className="space-y-2">
            {aiAnalysis?.strengths?.map((s, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </Section>
        <Section icon={XCircle} title="Areas to Improve" color="text-red-400">
          <ul className="space-y-2">
            {aiAnalysis?.weaknesses?.map((w, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                <XCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                {w}
              </li>
            ))}
          </ul>
        </Section>
      </div>

      {/* Missing Skills */}
      {aiAnalysis?.missingSkills?.length > 0 && (
        <Section icon={AlertTriangle} title="Missing Skills" color="text-amber-400">
          <div className="flex flex-wrap gap-2">
            {aiAnalysis.missingSkills.map((skill, i) => (
              <Tag key={i} variant="red">{skill}</Tag>
            ))}
          </div>
        </Section>
      )}

      {/* Improvement Suggestions */}
      {aiAnalysis?.improvementSuggestions?.length > 0 && (
        <Section icon={Lightbulb} title="Improvement Suggestions" color="text-amber-400">
          <ol className="space-y-3">
            {aiAnalysis.improvementSuggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-300">
                <span className="w-5 h-5 bg-amber-500/10 text-amber-400 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </Section>
      )}

      {/* Interview Tips */}
      {aiAnalysis?.interviewTips?.length > 0 && (
        <Section icon={MessageSquare} title="Interview Preparation Tips" color="text-blue-400">
          <ul className="space-y-3">
            {aiAnalysis.interviewTips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                <span className="text-blue-400 mt-0.5 flex-shrink-0">💬</span>
                {tip}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Keywords */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {matchedKeywords?.length > 0 && (
          <Section icon={CheckCircle} title={`Matched Keywords (${matchedKeywords.length})`} color="text-emerald-400">
            <div className="flex flex-wrap gap-1.5">
              {matchedKeywords.map((k, i) => <Tag key={i} variant="green">{k}</Tag>)}
            </div>
          </Section>
        )}
        {missingKeywords?.length > 0 && (
          <Section icon={Key} title={`Missing Keywords (${missingKeywords.length})`} color="text-red-400">
            <div className="flex flex-wrap gap-1.5">
              {missingKeywords.map((k, i) => <Tag key={i} variant="red">{k}</Tag>)}
            </div>
          </Section>
        )}
      </div>

      {/* CTA */}
      <div className="card p-6 text-center">
        <p className="text-slate-400 text-sm mb-4">Want to try with a different job description?</p>
        <Link to="/analyze" className="btn-primary inline-flex items-center gap-2">
          <RefreshCw className="w-4 h-4" /> Run New Analysis
        </Link>
      </div>
    </div>
  );
}
