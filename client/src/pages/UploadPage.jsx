import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { resumeService } from '../services/resume.service';
import { Upload, FileText, CheckCircle, AlertCircle, X, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function UploadPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploaded, setUploaded] = useState(null);

  const onDrop = useCallback((accepted, rejected) => {
    if (rejected.length > 0) {
      toast.error('Only PDF and DOCX files are allowed (max 5MB)');
      return;
    }
    setFile(accepted[0]);
    setUploaded(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxSize: 5 * 1024 * 1024,
    maxFiles: 1,
  });

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setProgress(0);
    try {
      const res = await resumeService.upload(file, setProgress);
      setUploaded(res.data.resume);
      toast.success('Resume uploaded successfully!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const formatSize = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in">
      <div>
        <h2 className="text-2xl font-bold text-white">Upload Resume</h2>
        <p className="text-slate-400 mt-1">Upload your PDF or DOCX resume to get started</p>
      </div>

      {!uploaded ? (
        <>
          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={`card p-10 text-center cursor-pointer transition-all duration-200 border-2 border-dashed ${
              isDragActive
                ? 'border-primary-500 bg-primary-500/5'
                : file
                ? 'border-emerald-500/50 bg-emerald-500/5'
                : 'border-slate-700 hover:border-slate-600 hover:bg-slate-800/30'
            }`}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-4">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                file ? 'bg-emerald-500/10' : 'bg-slate-800'
              }`}>
                {file
                  ? <FileText className="w-8 h-8 text-emerald-400" />
                  : <Upload className="w-8 h-8 text-slate-400" />
                }
              </div>
              {file ? (
                <div>
                  <p className="text-white font-semibold">{file.name}</p>
                  <p className="text-slate-400 text-sm mt-1">{formatSize(file.size)}</p>
                </div>
              ) : (
                <div>
                  <p className="text-white font-medium">
                    {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume'}
                  </p>
                  <p className="text-slate-400 text-sm mt-1">or click to browse — PDF, DOCX up to 5MB</p>
                </div>
              )}
            </div>
          </div>

          {/* Action buttons */}
          {file && (
            <div className="flex gap-3">
              <button
                onClick={() => setFile(null)}
                className="btn-secondary flex items-center gap-2"
              >
                <X className="w-4 h-4" /> Remove
              </button>
              <button
                onClick={handleUpload}
                disabled={uploading}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Uploading... {progress}%
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" /> Upload Resume
                  </>
                )}
              </button>
            </div>
          )}

          {/* Progress bar */}
          {uploading && (
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {/* Tips */}
          <div className="card p-5">
            <p className="text-sm font-medium text-slate-300 mb-3">💡 Tips for best results</p>
            <ul className="space-y-2 text-sm text-slate-400">
              {[
                'Use a clean, text-based resume (not scanned images)',
                'Include relevant keywords from your target job',
                'Ensure all sections are clearly labeled',
                'Keep your resume under 2 pages for best ATS performance',
              ].map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-primary-500 mt-0.5">•</span> {tip}
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        /* Success state */
        <div className="card p-8 text-center space-y-6">
          <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Upload Successful!</h3>
            <p className="text-slate-400 mt-2">{uploaded.originalName}</p>
          </div>
          {uploaded.parsedData?.skills?.length > 0 && (
            <div>
              <p className="text-sm text-slate-400 mb-3">Skills detected</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {uploaded.parsedData.skills.slice(0, 10).map(skill => (
                  <span key={skill} className="badge bg-primary-500/10 text-primary-400 border border-primary-500/20">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="flex gap-3 justify-center">
            <button onClick={() => { setFile(null); setUploaded(null); }} className="btn-secondary">
              Upload Another
            </button>
            <button
              onClick={() => navigate('/analyze')}
              className="btn-primary flex items-center gap-2"
            >
              Analyze Now <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
