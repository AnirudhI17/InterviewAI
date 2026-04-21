import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import useAppStore from '../store/useAppStore';
import PageWrapper from '../components/layout/PageWrapper';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { generateResume } from '../api/client';
import {
  FileText, RefreshCw, Download, AlertTriangle, ArrowRight,
  Edit3, Eye, X, Plus, Check, User, Sparkles,
} from 'lucide-react';

const requiredFields = [
  { key: 'name', label: 'Full Name', check: (p) => !!p.name },
  { key: 'role', label: 'Target Role', check: (p) => !!p.role },
  { key: 'skills', label: 'Skills (at least 2)', check: (p) => p.skills?.length >= 2 },
  { key: 'education', label: 'Education', check: (p) => !!p.education },
];

export default function ResumePage() {
  const navigate = useNavigate();
  const { profile, resume, setResume, loading, setLoading } = useAppStore();
  const resumeRef = useRef(null);

  // 'idle' | 'preview' | 'edit'
  const [view, setView] = useState(resume ? 'preview' : 'idle');
  const [editData, setEditData] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const missingFields = requiredFields.filter((f) => !f.check(profile));
  const hasAllFields = missingFields.length === 0;

  // ─── Generate Resume ───
  const handleGenerate = async () => {
    if (!hasAllFields) return;
    setLoading('resume', true);
    try {
      const result = await generateResume({
        name: profile.name || 'Candidate',
        role: profile.role,
        tier: profile.tier,
        skills: profile.skills,
        projects: profile.projects,
        experience: profile.experience,
        education: profile.education,
      });
      setResume(result);
      setEditData(null);
      setView('preview');
    } catch (err) {
      console.error('Resume generation failed:', err);
      alert('Failed to generate resume. Make sure the backend is running.');
    } finally {
      setLoading('resume', false);
    }
  };

  // ─── Switch to Edit ───
  const handleEdit = () => {
    setEditData(JSON.parse(JSON.stringify(resume)));
    setView('edit');
  };

  // ─── Save Edits & Return to Preview ───
  const handleSaveEdits = () => {
    setResume(editData);
    setView('preview');
  };

  // ─── Direct Photo Upload ───
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if(file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setResume({ ...resume, photo: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePhotoRemove = () => {
    setResume({ ...resume, photo: null });
  };

  // ─── Download PDF (True Text) ───
  const handleDownloadPDF = useCallback(async () => {
    const originalTitle = document.title;
    const nameStr = profile?.name || 'Candidate';
    document.title = `${nameStr.replace(/\\s+/g, '_')}_Resume`;

    const style = document.createElement('style');
    style.innerHTML = `
      @media print {
        body * {
          visibility: hidden;
        }
        #resume-print-area, #resume-print-area * {
          visibility: visible;
        }
        #resume-print-area {
          position: absolute;
          left: 0;
          top: 0;
          margin: 0;
          padding: 0;
          width: 100%;
          box-shadow: none !important;
          background-color: white !important;
        }
        @page {
          size: A4 portrait;
          margin: 0;
        }
      }
    `;
    document.head.appendChild(style);
    
    // Give DOM a cycle to apply the stylesheet
    setTimeout(() => {
      window.print();
      // Remove it shortly after so it doesn't break normal app behavior
      setTimeout(() => {
        document.head.removeChild(style);
        document.title = originalTitle;
      }, 1000);
    }, 100);
  }, [profile]);

  // ═══════════════════════════════════════════════
  //  RENDER: Missing Fields Alert
  // ═══════════════════════════════════════════════
  if (!hasAllFields) {
    return (
      <PageWrapper title="Resume Generator" subtitle="Create an ATS-friendly resume">
        <Card className="max-w-lg mx-auto text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-warning/10 flex items-center justify-center mb-4">
            <AlertTriangle size={28} className="text-warning" />
          </div>
          <h2 className="text-lg font-semibold text-gray-100 mb-2">Profile Incomplete</h2>
          <p className="text-sm text-gray-500 mb-6">
            Complete these fields before generating your resume:
          </p>
          <div className="space-y-2 mb-6 text-left">
            {requiredFields.map((f) => {
              const ok = f.check(profile);
              return (
                <div key={f.key} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border
                  ${ok ? 'bg-success/5 border-success/15' : 'bg-danger/5 border-danger/15'}`}>
                  {ok ? <Check size={14} className="text-success" /> : <X size={14} className="text-danger" />}
                  <span className={`text-sm ${ok ? 'text-gray-400' : 'text-gray-300'}`}>{f.label}</span>
                </div>
              );
            })}
          </div>
          <Button onClick={() => navigate('/profile')} size="lg" className="w-full">
            <User size={18} /> Complete Your Profile <ArrowRight size={16} />
          </Button>
        </Card>
      </PageWrapper>
    );
  }

  // ═══════════════════════════════════════════════
  //  RENDER: Main Resume Page
  // ═══════════════════════════════════════════════
  return (
    <PageWrapper title="Resume Generator" subtitle="Generate, preview, edit, and download your resume as PDF">
      
      {/* ─── Top Action Bar ─── */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <Button onClick={handleGenerate} loading={loading.resume}>
          {resume ? <RefreshCw size={16} /> : <Sparkles size={16} />}
          {resume ? 'Regenerate' : 'Generate Resume'}
        </Button>

        {resume && view === 'preview' && (
          <Button variant="secondary" onClick={handleEdit}>
            <Edit3 size={16} /> Edit Resume
          </Button>
        )}

        {view === 'edit' && (
          <Button variant="secondary" onClick={handleSaveEdits}>
            <Check size={16} /> Save & Preview
          </Button>
        )}

        {resume && (
          <Button
            variant="secondary"
            onClick={handleDownloadPDF}
            loading={downloading}
            className="ml-auto"
          >
            <Download size={16} /> Download PDF
          </Button>
        )}
      </div>

      {/* ─── Loading State ─── */}
      {loading.resume && (
        <Card className="flex items-center justify-center min-h-[600px]">
          <LoadingSpinner 
            messages={[
              "📝 Analyzing your profile...",
              "✨ Crafting professional summary...",
              "🎯 Highlighting key skills...",
              "📊 Optimizing for ATS...",
              "🚀 Finalizing your resume..."
            ]}
          />
        </Card>
      )}

      {/* ─── Idle — No Resume Yet ─── */}
      {!loading.resume && view === 'idle' && !resume && (
        <Card className="flex flex-col items-center justify-center min-h-[500px] text-center">
          <FileText size={56} className="text-gray-700 mb-4" />
          <h3 className="text-gray-400 font-medium text-lg">No Resume Generated Yet</h3>
          <p className="text-sm text-gray-600 mt-2 max-w-md">
            Click "Generate Resume" to create a professional resume using AI, then preview, edit, and download as PDF.
          </p>
        </Card>
      )}

      {/* ─── Preview Mode ─── */}
      {!loading.resume && view === 'preview' && resume && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2">
            <div ref={resumeRef} id="resume-print-area">
              <ResumePDFTemplate data={resume} name={profile.name} role={profile.role} onPhotoUpload={handlePhotoUpload} onPhotoRemove={handlePhotoRemove} />
            </div>
          </div>
          <div className="space-y-4">
            {resume.atsScore != null && (
              <Card>
                <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">ATS Score</h3>
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-bold text-accent-light">{resume.atsScore}</span>
                  <span className="text-sm text-gray-500">/ 100</span>
                </div>
              </Card>
            )}
            {resume.suggestions?.length > 0 && (
              <Card>
                <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">
                  Suggestions
                </h3>
                <ul className="space-y-2">
                  {resume.suggestions.map((s, i) => (
                    <li key={i} className="text-sm text-gray-400 flex items-start gap-2">
                      <span className="text-warning mt-0.5 flex-shrink-0">→</span>{s}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
            <Card className="text-center">
              <p className="text-xs text-gray-500 mb-3">Happy with the resume?</p>
              <Button onClick={handleDownloadPDF} loading={downloading} className="w-full">
                <Download size={16} /> Download as PDF
              </Button>
            </Card>
          </div>
        </div>
      )}

      {/* ─── Edit Mode ─── */}
      {!loading.resume && view === 'edit' && editData && (
        <ResumeEditor data={editData} onChange={setEditData} />
      )}
    </PageWrapper>
  );
}


// ═══════════════════════════════════════════════════
//  Resume PDF Template (preview)
// ═══════════════════════════════════════════════════
function ResumePDFTemplate({ data, name, role, onPhotoUpload, onPhotoRemove }) {
  const contactParts = [
    data.email, 
    data.linkedin, 
    data.github, 
    data.phone
  ].filter(Boolean);

  const displayEducation = typeof data.education === 'object' ? data.education : { degree: data.education };

  // If there is an image, we enforce min-height so text doesn't overlap below the image left area if there are few contacts.
  return (
    <div className="bg-white text-black px-10 py-12 shadow-xl mx-auto w-full max-w-[210mm] min-h-[297mm] box-border relative" style={{ fontFamily: "'Times New Roman', Times, serif", lineHeight: '1.4' }}>
      
      {/* Header */}
      <div className={`relative mb-6 text-center z-10 group ${data.photo || onPhotoUpload ? 'min-h-[90px]' : ''}`}>
        {data.photo ? (
          <>
            <img src={data.photo} alt="Profile" className="absolute left-0 top-0 w-[85px] h-[105px] object-cover border border-gray-300" />
            {onPhotoRemove && (
              <button onClick={onPhotoRemove} title="Remove Photo" className="absolute left-[92px] top-0 text-[10px] text-danger hover:underline opacity-0 group-hover:opacity-100 transition-opacity bg-white px-1 print:hidden">
                Remove
              </button>
            )}
          </>
        ) : onPhotoUpload ? (
          <label className="absolute left-0 top-0 w-[85px] h-[105px] border border-dashed border-gray-400 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors opacity-70 hover:opacity-100 text-gray-500 hover:text-blue-600 hover:border-blue-500">
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-1"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
             <span className="text-[10px] text-center uppercase tracking-wide font-medium mt-1">Add Photo</span>
             <input type="file" className="hidden" accept="image/*" onChange={onPhotoUpload} />
          </label>
        ) : null}
        <h1 className="text-3xl font-bold mb-1 pt-1 tracking-wide">{name || 'Your Name'}</h1>
        
        {contactParts.length > 0 ? (
          <p className="text-[14px] mt-1 text-gray-800">
            {contactParts.join(' — ')}
          </p>
        ) : (
          <p className="text-[14px] mt-1 text-gray-800">email@example.com — LinkedIn — Github</p>
        )}
      </div>

      <div className="space-y-4">
        {displayEducation && (displayEducation.degree || displayEducation.institution) && (
          <section>
            <h2 className="text-[15px] uppercase tracking-wider border-b border-black pb-0.5 mb-2 font-normal">Education</h2>
            <div className="text-[14px] leading-snug">
               <div className="flex justify-between items-baseline">
                 <div className="font-bold flex items-center gap-1"><span className="text-xl leading-none transform translate-y-0.5 mr-1">•</span> {displayEducation.institution || 'University Name'}</div>
                 <div className="text-[13px]">{displayEducation.location || ''}</div>
               </div>
               <div className="flex justify-between items-baseline pl-[18px] mt-0.5">
                 <div className="italic">{displayEducation.degree || ''}{displayEducation.gpa ? `; CGPA: ${displayEducation.gpa}` : ''}</div>
                 <div className="italic text-[13px]">{displayEducation.year || ''}</div>
               </div>
            </div>
          </section>
        )}

        {data.projects?.length > 0 && (
          <section>
            <h2 className="text-[15px] uppercase tracking-wider border-b border-black pb-0.5 mb-2 font-normal">Experience / Projects</h2>
            <div className="space-y-4">
              {data.projects.map((p, i) => (
                <div key={i} className="text-[14px] leading-snug">
                   <div className="flex justify-between items-baseline">
                     <div className="font-bold flex items-center gap-1"><span className="text-xl leading-none transform translate-y-0.5 mr-1">•</span> {p.name}</div>
                     {p.location && <div className="text-[13px]">{p.location}</div>}
                   </div>
                   <div className="flex justify-between items-baseline pl-[18px] mt-0.5">
                     <div className="italic">{Array.isArray(p.technologies) ? p.technologies.join(', ') : (p.technologies || p.role || '')}</div>
                     {p.date && <div className="italic text-[13px]">{p.date}</div>}
                   </div>
                   {p.description && <p className="pl-[18px] mt-0.5">{p.description}</p>}
                   {p.highlights?.length > 0 && (
                     <ul className="pl-[26px] mt-1 space-y-0.5 list-none">
                       {p.highlights.map((h, j) => (
                         <li key={j} className="flex gap-2 items-start"><span className="text-[11px] transform translate-y-1">○</span> <span>{h}</span></li>
                       ))}
                     </ul>
                   )}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.skills && (
          <section>
            <h2 className="text-[15px] uppercase tracking-wider border-b border-black pb-0.5 mb-2 font-normal">Skills</h2>
            <div className="text-[14px] pl-[18px] space-y-1 leading-snug relative">
               <span className="absolute left-[-4px] text-xl leading-none top-[-2px]">•</span> 
              {data.skills.technical && (
                <div>
                  <strong>Technical:</strong> {Array.isArray(data.skills.technical) ? data.skills.technical.join(', ') : data.skills.technical}
                </div>
              )}
              {data.skills.soft && (
                 <div>
                  <strong>Soft Skills:</strong> {Array.isArray(data.skills.soft) ? data.skills.soft.join(', ') : data.skills.soft}
                </div>
              )}
            </div>
          </section>
        )}

        {data.certifications?.length > 0 && (
          <section>
            <h2 className="text-[15px] uppercase tracking-wider border-b border-black pb-0.5 mb-2 font-normal">Certifications</h2>
            <div className="text-[14px] pl-[18px] space-y-1 leading-snug relative">
               <span className="absolute left-[-4px] text-xl leading-none top-[-2px]">•</span> 
               {Array.isArray(data.certifications) ? data.certifications.join(' — ') : data.certifications}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}


// ═══════════════════════════════════════════════════
//  Resume Editor
// ═══════════════════════════════════════════════════
function ResumeEditor({ data, onChange }) {
  const update = (path, value) => {
    const d = JSON.parse(JSON.stringify(data));
    const keys = path.split('.');
    let obj = d;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!obj[keys[i]]) obj[keys[i]] = {};
      obj = obj[keys[i]];
    }
    obj[keys[keys.length - 1]] = value;
    onChange(d);
  };

  const updateProject = (idx, key, val) => {
    const projects = [...(data.projects || [])];
    projects[idx] = { ...projects[idx], [key]: val };
    onChange({ ...data, projects });
  };

  const updateHighlight = (pIdx, hIdx, val) => {
    const projects = [...(data.projects || [])];
    const hl = [...(projects[pIdx].highlights || [])];
    hl[hIdx] = val;
    projects[pIdx] = { ...projects[pIdx], highlights: hl };
    onChange({ ...data, projects });
  };

  const addHighlight = (pIdx) => {
    const projects = [...(data.projects || [])];
    projects[pIdx] = { ...projects[pIdx], highlights: [...(projects[pIdx].highlights || []), ''] };
    onChange({ ...data, projects });
  };

  const removeHighlight = (pIdx, hIdx) => {
    const projects = [...(data.projects || [])];
    projects[pIdx] = { ...projects[pIdx], highlights: projects[pIdx].highlights.filter((_, i) => i !== hIdx) };
    onChange({ ...data, projects });
  };

  return (
    <div className="max-w-2xl space-y-5">
      <Card>
        <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">Profile Photo</h3>
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-surface-200/50 transition-colors cursor-pointer relative"
             onDragOver={(e) => e.preventDefault()}
             onDrop={(e) => {
               e.preventDefault();
               const file = e.dataTransfer.files[0];
               if(file && file.type.startsWith('image/')) {
                 const reader = new FileReader();
                 reader.onload = () => update('photo', reader.result);
                 reader.readAsDataURL(file);
               }
             }}>
          {data.photo ? (
            <div className="flex flex-col items-center gap-3 relative z-10">
              <img src={data.photo} className="w-24 h-32 object-cover border border-gray-300 rounded-md shadow-sm" alt="Profile" />
              <button onClick={(e) => { e.stopPropagation(); update('photo', null); }} className="text-xs text-danger hover:underline relative z-20">Remove Photo</button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <span className="text-gray-500 text-sm">Drag & drop your photo here, or click to browse</span>
              <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={(e) => {
                 const file = e.target.files[0];
                 if(file) {
                   const reader = new FileReader();
                   reader.onload = () => update('photo', reader.result);
                   reader.readAsDataURL(file);
                 }
              }} />
            </div>
          )}
        </div>
      </Card>

      <Card>
        <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">Contact Details</h3>
        <div className="grid grid-cols-2 gap-3">
          <input value={data.email || ''} onChange={e => update('email', e.target.value)} className="input-field text-sm" placeholder="Email" />
          <input value={data.phone || ''} onChange={e => update('phone', e.target.value)} className="input-field text-sm" placeholder="Phone" />
          <input value={data.linkedin || ''} onChange={e => update('linkedin', e.target.value)} className="input-field text-sm" placeholder="LinkedIn URL / Handle" />
          <input value={data.github || ''} onChange={e => update('github', e.target.value)} className="input-field text-sm" placeholder="GitHub URL / Handle" />
        </div>
      </Card>

      <Card>
        <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2">Professional Summary</h3>
        <textarea value={data.summary || ''} onChange={(e) => update('summary', e.target.value)} rows={3} className="input-field resize-none text-sm" />
      </Card>

      <Card>
        <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">Skills</h3>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Technical (comma separated)</label>
            <input value={Array.isArray(data.skills?.technical) ? data.skills.technical.join(', ') : (data.skills?.technical || '')} onChange={(e) => update('skills.technical', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} className="input-field text-sm" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Soft Skills (comma separated)</label>
            <input value={Array.isArray(data.skills?.soft) ? data.skills.soft.join(', ') : (data.skills?.soft || '')} onChange={(e) => update('skills.soft', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} className="input-field text-sm" />
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">Projects / Experience</h3>
        <div className="space-y-4">
          {data.projects?.map((p, pIdx) => (
            <div key={pIdx} className="p-4 bg-surface-200/30 rounded-xl space-y-2">
              <input value={p.name || ''} onChange={(e) => updateProject(pIdx, 'name', e.target.value)} className="input-field text-sm font-medium" placeholder="Project or Company Name" />
              <input value={p.location || ''} onChange={(e) => updateProject(pIdx, 'location', e.target.value)} className="input-field text-sm" placeholder="Location (e.g. Bangalore, KA)" />
              <div className="grid grid-cols-2 gap-2">
                <input value={Array.isArray(p.technologies) ? p.technologies.join(', ') : (p.technologies || p.role || '')} onChange={(e) => updateProject(pIdx, 'technologies', e.target.value)} className="input-field text-sm" placeholder="Role or Tech Stack" />
                <input value={p.date || ''} onChange={(e) => updateProject(pIdx, 'date', e.target.value)} className="input-field text-sm" placeholder="Date (e.g. Jan 2024 - Present)" />
              </div>
              <input value={p.description || ''} onChange={(e) => updateProject(pIdx, 'description', e.target.value)} className="input-field text-sm" placeholder="Short description" />
              <div className="space-y-1.5">
                <label className="text-xs text-gray-500">Highlights (Bullets)</label>
                {p.highlights?.map((h, hIdx) => (
                  <div key={hIdx} className="flex gap-2">
                    <input value={h} onChange={(e) => updateHighlight(pIdx, hIdx, e.target.value)} className="input-field text-sm flex-1" placeholder="Highlight" />
                    <button onClick={() => removeHighlight(pIdx, hIdx)} className="text-gray-500 hover:text-danger transition-colors px-2"><X size={14} /></button>
                  </div>
                ))}
                <button onClick={() => addHighlight(pIdx)} className="text-xs text-accent-light hover:text-accent flex items-center gap-1 mt-1"><Plus size={12} /> Add highlight</button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2">Education</h3>
        <div className="space-y-2">
          <input value={data.education?.institution || ''} onChange={(e) => update('education.institution', e.target.value)} className="input-field text-sm" placeholder="Institution" />
          <input value={data.education?.location || ''} onChange={(e) => update('education.location', e.target.value)} className="input-field text-sm" placeholder="Location (e.g. Noida, UP)" />
          <input value={data.education?.degree || (typeof data.education === 'string' ? data.education : '')} onChange={(e) => update('education.degree', e.target.value)} className="input-field text-sm" placeholder="Degree" />
          <div className="grid grid-cols-2 gap-2">
            <input value={data.education?.year || ''} onChange={(e) => update('education.year', e.target.value)} className="input-field text-sm" placeholder="Dates" />
            <input value={data.education?.gpa || ''} onChange={(e) => update('education.gpa', e.target.value)} className="input-field text-sm" placeholder="GPA / Score" />
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">Certifications</h3>
        <input 
          value={Array.isArray(data.certifications) ? data.certifications.join(', ') : (data.certifications || '')} 
          onChange={(e) => update('certifications', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} 
          className="input-field text-sm" 
          placeholder="e.g. AWS Certified Solutions Architect, CompTIA Security+" 
        />
      </Card>
    </div>
  );
}


// ═══════════════════════════════════════════════════
//  Build raw HTML string for PDF (avoids Tailwind issues)
// ═══════════════════════════════════════════════════
function buildResumeHTML(data, name, role) {
  const techSkills = Array.isArray(data.skills?.technical) ? data.skills.technical.join(', ') : (data.skills?.technical || '');
  const softSkills = Array.isArray(data.skills?.soft) ? data.skills.soft.join(', ') : (data.skills?.soft || '');
  const certs = Array.isArray(data.certifications) ? data.certifications.join(' — ') : (data.certifications || '');

  const projectsHTML = (data.projects || []).map(p => {
    const tech = Array.isArray(p.technologies) ? p.technologies.join(', ') : (p.technologies || p.role || '');
    return `
    <div style="margin-bottom:14px;font-size:14px;line-height:1.3;">
      <div style="display:flex;justify-content:space-between;align-items:baseline;">
        <div style="font-weight:bold;"><span style="font-size:18px;line-height:0;margin-right:2px;">•</span> ${p.name || ''}</div>
        ${p.location ? `<div style="font-size:13px;">${p.location}</div>` : ''}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;padding-left:14px;margin-top:2px;">
        <div style="font-style:italic;">${tech}</div>
        ${p.date ? `<div style="font-size:13px;font-style:italic;">${p.date}</div>` : ''}
      </div>
      ${p.description ? `<p style="margin:2px 0 0 14px;">${p.description}</p>` : ''}
      ${p.highlights?.length ? `<div style="margin:4px 0 0 20px;">
        ${p.highlights.map(h => `<div style="margin-bottom:2px;display:flex;"><span style="font-size:10px;margin-right:6px;margin-top:2px;">○</span><span>${h}</span></div>`).join('')}
      </div>` : ''}
    </div>
  `}).join('');

  const displayEdu = typeof data.education === 'object' ? data.education : { degree: data.education };
  const eduInst = displayEdu.institution || '';
  const eduLoc = displayEdu.location || '';
  const eduDegree = displayEdu.degree || '';
  const eduYear = displayEdu.year || '';
  const eduGPA = displayEdu.gpa || '';

  const contactParts = [data.email, data.linkedin, data.github, data.phone].filter(Boolean);
  const contactText = contactParts.length > 0 ? contactParts.join(' — ') : 'email@example.com — LinkedIn — Github';

  return `
    <div style="font-family:'Times New Roman',Times,serif;color:black;padding:40px;width:100%;box-sizing:border-box;">
      
      <div style="text-align:center;position:relative;margin-bottom:24px;${data.photo ? 'min-height:90px;' : 'min-height:30px;'}">
        ${data.photo ? `<img src="${data.photo}" style="position:absolute;left:0;top:-10px;width:85px;height:105px;object-fit:cover;border:1px solid #ccc;" />` : ''}
        <h1 style="font-size:26px;font-weight:bold;margin:0;padding-top:4px;">${name || 'Your Name'}</h1>
        <p style="font-size:14px;margin:6px 0 0 0;">${contactText}</p>
      </div>

      ${(eduDegree || eduInst) ? `
      <div style="margin-bottom:16px;">
        <h2 style="font-size:15px;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid black;margin:0 0 8px 0;padding-bottom:2px;font-weight:normal;">Education</h2>
        <div style="font-size:14px;line-height:1.3;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;">
            <div style="font-weight:bold;"><span style="font-size:18px;line-height:0;margin-right:2px;">•</span> ${eduInst || 'University Name'}</div>
            <div style="font-size:13px;">${eduLoc}</div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:baseline;padding-left:14px;margin-top:2px;">
            <div style="font-style:italic;">${eduDegree}${eduGPA ? `; CGPA: ${eduGPA}` : ''}</div>
            <div style="font-size:13px;font-style:italic;">${eduYear}</div>
          </div>
        </div>
      </div>` : ''}

      ${projectsHTML ? `
      <div style="margin-bottom:16px;">
        <h2 style="font-size:15px;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid black;margin:0 0 8px 0;padding-bottom:2px;font-weight:normal;">Experience / Projects</h2>
        ${projectsHTML}
      </div>` : ''}

      ${(techSkills || softSkills) ? `
      <div style="margin-bottom:16px;">
        <h2 style="font-size:15px;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid black;margin:0 0 8px 0;padding-bottom:2px;font-weight:normal;">Skills</h2>
        <div style="font-size:14px;line-height:1.4;padding-left:14px;position:relative;">
          <span style="position:absolute;left:-4px;top:-2px;font-size:18px;">•</span>
          ${techSkills ? `<div><strong>Technical:</strong> ${techSkills}</div>` : ''}
          ${softSkills ? `<div><strong>Soft Skills:</strong> ${softSkills}</div>` : ''}
        </div>
      </div>` : ''}

      ${certs ? `
      <div style="margin-bottom:16px;">
        <h2 style="font-size:15px;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid black;margin:0 0 8px 0;padding-bottom:2px;font-weight:normal;">Certifications</h2>
        <div style="font-size:14px;line-height:1.4;padding-left:14px;position:relative;">
          <span style="position:absolute;left:-4px;top:-2px;font-size:18px;">•</span>
          ${certs}
        </div>
      </div>` : ''}

    </div>
  `;
}
