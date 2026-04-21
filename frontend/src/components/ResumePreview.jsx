import Card from './ui/Card';
import Badge from './ui/Badge';
import { Copy, CheckCheck } from 'lucide-react';
import { useState } from 'react';

export default function ResumePreview({ resume }) {
  const [copied, setCopied] = useState(false);

  if (!resume) return null;

  const handleCopy = () => {
    const text = formatResumeText(resume);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4 animate-slide-up">
      {/* ATS Score */}
      {resume.atsScore && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">ATS Score:</span>
          <Badge color={resume.atsScore >= 70 ? 'green' : resume.atsScore >= 40 ? 'yellow' : 'red'}>
            {resume.atsScore}/100
          </Badge>
        </div>
      )}

      {/* Resume Content */}
      <Card className="relative">
        {/* Copy button */}
        <button
          onClick={handleCopy}
          className="absolute top-4 right-4 p-2 rounded-lg bg-surface-50/50 text-gray-400 
            hover:text-gray-200 hover:bg-surface-50 transition-all"
        >
          {copied ? <CheckCheck size={16} className="text-success" /> : <Copy size={16} />}
        </button>

        <div className="space-y-5 pr-10">
          {/* Summary */}
          {resume.summary && (
            <div>
              <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2">
                Professional Summary
              </h3>
              <p className="text-sm text-gray-300 leading-relaxed">{resume.summary}</p>
            </div>
          )}

          {/* Skills */}
          {resume.skills && (
            <div>
              <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2">
                Skills
              </h3>
              <div className="space-y-2">
                {resume.skills.technical && (
                  <div>
                    <span className="text-xs text-gray-500">Technical: </span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {resume.skills.technical.map((s, i) => (
                        <Badge key={i} color="blue">{s}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {resume.skills.soft && (
                  <div>
                    <span className="text-xs text-gray-500">Soft: </span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {resume.skills.soft.map((s, i) => (
                        <Badge key={i} color="purple">{s}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Projects */}
          {resume.projects && resume.projects.length > 0 && (
            <div>
              <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2">
                Projects
              </h3>
              <div className="space-y-3">
                {resume.projects.map((project, i) => (
                  <div key={i} className="p-3 bg-surface-200/30 rounded-lg">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium text-gray-200">{project.name}</h4>
                      {project.technologies && (
                        <div className="flex gap-1">
                          {project.technologies.slice(0, 3).map((t, j) => (
                            <span key={j} className="text-[10px] text-gray-500">{t}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{project.description}</p>
                    {project.highlights && (
                      <ul className="mt-2 space-y-1">
                        {project.highlights.map((h, j) => (
                          <li key={j} className="text-xs text-gray-400 flex items-start gap-1.5">
                            <span className="text-accent mt-0.5">•</span>
                            {h}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {resume.education && (
            <div>
              <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2">
                Education
              </h3>
              <p className="text-sm text-gray-300">
                {resume.education.degree} — {resume.education.institution}
                {resume.education.year && ` (${resume.education.year})`}
                {resume.education.gpa && ` | GPA: ${resume.education.gpa}`}
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* Suggestions */}
      {resume.suggestions && resume.suggestions.length > 0 && (
        <Card>
          <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">
            Improvement Suggestions
          </h3>
          <ul className="space-y-2">
            {resume.suggestions.map((s, i) => (
              <li key={i} className="text-sm text-gray-400 flex items-start gap-2">
                <span className="text-warning mt-0.5">→</span>
                {s}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function formatResumeText(resume) {
  let text = '';
  if (resume.summary) text += `PROFESSIONAL SUMMARY\n${resume.summary}\n\n`;
  if (resume.skills?.technical)
    text += `TECHNICAL SKILLS\n${resume.skills.technical.join(', ')}\n\n`;
  if (resume.projects) {
    text += 'PROJECTS\n';
    resume.projects.forEach((p) => {
      text += `${p.name}\n${p.description}\n`;
      p.highlights?.forEach((h) => (text += `• ${h}\n`));
      text += '\n';
    });
  }
  if (resume.education) {
    text += `EDUCATION\n${resume.education.degree} — ${resume.education.institution}\n`;
  }
  return text;
}
