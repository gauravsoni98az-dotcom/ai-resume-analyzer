import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { resumeService, analysisService } from '../services/resume.service';
import { Brain, FileText, Briefcase, Sparkles, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AnalyzePage() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [loadingResumes, setLoadingResumes] = useState(true);

  useEffect(() => {
    resumeService.getAll()
      .then(res => {
        setResumes(res.data.resumes || []);
        if (res.data.resumes?.length > 0) {
          setSelectedResume(res.data.resumes[0]._id);
        }
      })
      .catch(() => toast.error('Failed to load resumes'))
      .finally(() => setLoadingResumes(false));
  }, []);

  const handleAnalyze = async () => {
    if (!selectedResume) { toast.error('Please select a resume'); return; }
    if (jobDescription.trim().length < 50) { toast.error('Please provide a more detailed job description (min 50 characters)'); return; }

    setAnalyzing(true);
    try {
      const res = await analysisService.create(selectedResume, jobDescription, jobTitle);
      toast.success('Analysis complete!');
      navigate(`/analysis/${res.data.analysis._id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in">
      <div>
        <h2 className="text-2xl font-bold text-white">Analyze Resume</h2>
        <p className="text-slate-400 mt-1">Match your resume against a job description and get AI-powered feedback</p>
      </div>

      {/* Resume Selection */}
      <div className="card p-6 space-y-4">
        <h3 className="text-base font-semibold text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary-400" /> Select Resume
        </h3>
        {loadingResumes ? (
          <div className="flex items-center gap-3 py-4">
            <div className="w-5 h-5 border-2 border-slate-700 border-t-primary-500 rounded-full animate-spin" />
            <span className="text-slate-400 text-sm">Loading resumes...</span>
          </div>
        ) : resumes.length === 0 ? (
          <div className="flex items-center gap-3 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
            <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
            <p className="text-sm text-amber-300">
              No resumes found.{' '}
              <a href="/upload" className="underline">Upload one first →</a>
            </p>
          </div>
        ) : (
          <div className="grid gap-2">
            {resumes.map(resume => (
              <label key={resume._id}
                className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer border transition-all ${
                  selectedResume === resume._id
                    ? 'border-primary-500 bg-primary-500/10'
                    : 'border-slate-700 hover:border-slate-600 bg-slate-800/30'
                }`}
              >
                <input
                  type="radio"
                  name="resume"
                  value={resume._id}
                  checked={selectedResume === resume._id}
                  onChange={() => setSelectedResume(resume._id)}
                  className="hidden"
                />
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  selectedResume === resume._id ? 'border-primary-500' : 'border-slate-600'
                }`}>
                  {selectedResume === resume._id && (
                    <div className="w-2 h-2 rounded-full bg-primary-500" />
                  )}
                </div>
                <div className="w-9 h-9 bg-slate-700 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4 text-slate-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate">{resume.originalName}</p>
                  <p className="text-xs text-slate-500">
                    {resume.fileType.toUpperCase()} • {new Date(resume.createdAt).toLocaleDateString()}
                    {resume.parsedData?.skills?.length > 0 && ` • ${resume.parsedData.skills.length} skills detected`}
                  </p>
                </div>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Job Details */}
      <div className="card p-6 space-y-4">
        <h3 className="text-base font-semibold text-white flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-accent-400" /> Job Details
        </h3>
        <div>
          <label className="label">Job Title (optional)</label>
          <input
            type="text"
            className="input"
            placeholder="e.g. Senior Frontend Developer"
            value={jobTitle}
            onChange={e => setJobTitle(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Job Description <span className="text-red-400">*</span></label>
          <textarea
            className="input min-h-[200px] resize-y"
            placeholder="Paste the full job description here. Include requirements, responsibilities, and qualifications for the most accurate ATS analysis..."
            value={jobDescription}
            onChange={e => setJobDescription(e.target.value)}
          />
          <p className="text-xs text-slate-500 mt-1.5">{jobDescription.length} characters (minimum 50)</p>
        </div>
      </div>

      {/* Analyze Button */}
      <button
        onClick={handleAnalyze}
        disabled={analyzing || resumes.length === 0 || !selectedResume}
        className="btn-primary w-full flex items-center justify-center gap-3 py-4 text-base"
      >
        {analyzing ? (
          <>
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span>Analyzing with Gemini AI...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            <span>Run AI Analysis</span>
          </>
        )}
      </button>

      {analyzing && (
        <p className="text-center text-sm text-slate-400 animate-pulse">
          This may take 10-30 seconds. Gemini is reading your resume...
        </p>
      )}
    </div>
  );
}
