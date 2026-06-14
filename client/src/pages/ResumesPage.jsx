import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { resumeService } from '../services/resume.service';
import { FileText, Trash2, Search, Upload, Calendar, HardDrive } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ResumesPage() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    resumeService.getAll()
      .then(res => setResumes(res.data.resumes || []))
      .catch(() => toast.error('Failed to load resumes'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this resume and all its analyses?')) return;
    setDeleting(id);
    try {
      await resumeService.delete(id);
      setResumes(prev => prev.filter(r => r._id !== id));
      toast.success('Resume deleted');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(null);
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">My Resumes</h2>
          <p className="text-slate-400 mt-1">{resumes.length} resume{resumes.length !== 1 ? 's' : ''} uploaded</p>
        </div>
        <Link to="/upload" className="btn-primary flex items-center gap-2">
          <Upload className="w-4 h-4" /> Upload
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-slate-700 border-t-primary-500 rounded-full animate-spin" />
        </div>
      ) : resumes.length === 0 ? (
        <div className="card p-16 text-center">
          <FileText className="w-14 h-14 text-slate-700 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-300 mb-2">No resumes yet</h3>
          <p className="text-slate-500 text-sm mb-6">Upload your first resume to get started</p>
          <Link to="/upload" className="btn-primary inline-flex items-center gap-2">
            <Upload className="w-4 h-4" /> Upload Resume
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {resumes.map(resume => (
            <div key={resume._id} className="card p-5 flex items-center gap-4 hover:border-slate-700 transition-colors">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                resume.fileType === 'pdf' ? 'bg-red-500/10' : 'bg-blue-500/10'
              }`}>
                <FileText className={`w-6 h-6 ${resume.fileType === 'pdf' ? 'text-red-400' : 'text-blue-400'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-200 truncate">{resume.originalName}</p>
                <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(resume.createdAt).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <HardDrive className="w-3 h-3" />
                    {formatSize(resume.fileSize)}
                  </span>
                  <span className="uppercase font-mono text-xs px-2 py-0.5 bg-slate-800 rounded">
                    {resume.fileType}
                  </span>
                </div>
                {resume.parsedData?.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {resume.parsedData.skills.slice(0, 5).map(skill => (
                      <span key={skill} className="text-xs px-2 py-0.5 bg-primary-500/10 text-primary-400 rounded-full">
                        {skill}
                      </span>
                    ))}
                    {resume.parsedData.skills.length > 5 && (
                      <span className="text-xs text-slate-500">+{resume.parsedData.skills.length - 5} more</span>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Link to="/analyze"
                  className="btn-secondary text-sm flex items-center gap-1.5 py-2 px-3">
                  <Search className="w-3.5 h-3.5" /> Analyze
                </Link>
                <button
                  onClick={() => handleDelete(resume._id)}
                  disabled={deleting === resume._id}
                  className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  {deleting === resume._id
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
