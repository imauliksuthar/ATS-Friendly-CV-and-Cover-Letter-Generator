import React, { useState, useRef } from 'react';
import type { GeneratedContent, CVData } from '../types';
import { exportCvToWord, exportCoverLetterToWord, exportCoverLetterToPdf } from '../utils/wordExporter';


declare const jspdf: any;

interface ResultsDisplayProps {
  content: GeneratedContent;
  companyName: string;
}

type ActiveTab = 'cv' | 'coverLetter' | 'feedback';

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => {
    const activeClasses = 'bg-[var(--color-accent-primary)] text-white';
    const inactiveClasses = 'bg-[var(--color-bg-tertiary)] text-[var(--color-text-secondary)] hover:bg-[var(--color-border)] hover:text-[var(--color-text-primary)]';
    return (
        <button
            onClick={onClick}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${active ? activeClasses : inactiveClasses}`}
        >
            {children}
        </button>
    );
};

const DownloadButton: React.FC<{ onClick: () => void; format: 'PDF' | 'Word'}> = ({ onClick, format }) => (
    <button
        onClick={onClick}
        className="flex items-center gap-2 px-3 py-1.5 bg-[var(--color-bg-tertiary)] text-[var(--color-text-secondary)] text-xs font-medium rounded-md hover:bg-[var(--color-border)] hover:text-[var(--color-text-primary)] transition-colors"
    >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
        {format}
    </button>
);


const CvContent: React.FC<{ cv: CVData }> = ({ cv }) => (
    <div className="text-sm font-serif bg-white text-black p-8 rounded-md">
        <div className="text-center border-b pb-4 border-gray-300">
            <h1 className="text-4xl font-bold">{cv.fullName}</h1>
            <p className="text-sm mt-2">
                {cv.contact.phone} | {cv.contact.email} | <a href={cv.contact.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">{cv.contact.linkedin}</a>
            </p>
        </div>
        
        <div className="mt-6">
            <h2 className="text-lg font-bold border-b border-gray-300 pb-1 uppercase tracking-wider">Professional Summary</h2>
            <p className="mt-2 text-gray-700">{cv.summary}</p>
        </div>
        
        <div className="mt-6">
            <h2 className="text-lg font-bold border-b border-gray-300 pb-1 uppercase tracking-wider">Work Experience</h2>
            {cv.experience.map((exp, index) => (
                <div key={index} className="mt-4">
                    <div className="flex justify-between items-baseline">
                        <h3 className="font-bold text-md">{exp.role}</h3>
                        <p className="text-xs font-mono">{exp.dates}</p>
                    </div>
                    <p className="text-sm italic">{exp.company}</p>
                    <ul className="list-disc list-inside mt-2 space-y-1 text-gray-700">
                        {exp.achievements.map((ach, i) => <li key={i}>{ach}</li>)}
                    </ul>
                </div>
            ))}
        </div>

        <div className="mt-6">
            <h2 className="text-lg font-bold border-b border-gray-300 pb-1 uppercase tracking-wider">Skills</h2>
             <div className="mt-2 text-gray-800">
                <p><span className="font-bold">Technical:</span> {cv.skills.technical.join(', ')}</p>
                <p className="mt-1"><span className="font-bold">Soft:</span> {cv.skills.soft.join(', ')}</p>
             </div>
        </div>
        
        <div className="mt-6">
            <h2 className="text-lg font-bold border-b border-gray-300 pb-1 uppercase tracking-wider">Education</h2>
            {cv.education.map((edu, index) => (
                <div key={index} className="mt-2 flex justify-between items-baseline">
                    <div>
                        <h3 className="font-bold text-md">{edu.degree}</h3>
                        <p className="text-sm italic">{edu.university}</p>
                    </div>
                     <p className="text-xs font-mono">{edu.dates}</p>
                </div>
            ))}
        </div>
    </div>
);

// FIX: Refactored FormattedFeedback component to correctly handle list rendering.
// The previous implementation was attempting to mutate props, which is an anti-pattern and caused the error.
// This new version correctly parses lines into paragraphs and lists of items.
const FormattedFeedback: React.FC<{ text: string }> = ({ text }) => {
    const elements: React.ReactNode[] = [];
    const lines = text.split('\n');

    let i = 0;
    while (i < lines.length) {
        const line = lines[i];
        if (line.trim().startsWith('* ')) {
            const listItems = [];
            while (i < lines.length && lines[i].trim().startsWith('* ')) {
                listItems.push(
                    <li key={i}>{lines[i].trim().substring(2)}</li>
                );
                i++;
            }
            elements.push(
                <ul key={`ul-${i}`} className="list-disc list-inside space-y-2 mt-2">
                    {listItems}
                </ul>
            );
        } else {
            if (line.trim()) {
                elements.push(<p key={i} className="mt-4">{line}</p>);
            }
            i++;
        }
    }

    return <>{elements}</>;
};


const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ content, companyName }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('cv');
  const cvDisplayRef = useRef<HTMLDivElement>(null);
  const userName = content.atsFriendlyCv.fullName;

 const handleDownloadCvAsPdf = () => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF('p', 'pt', 'a4');
    const cv = content.atsFriendlyCv;

    const pageHeight = doc.internal.pageSize.height;
    const pageWidth = doc.internal.pageSize.width;
    const margin = 50;
    const maxLineWidth = pageWidth - margin * 2;
    let y = margin;

    const checkPageBreak = (neededHeight: number) => {
        if (y + neededHeight > pageHeight - margin) {
            doc.addPage();
            y = margin;
        }
    };

    // Full Name
    doc.setFontSize(24).setFont('helvetica', 'bold');
    doc.text(cv.fullName, pageWidth / 2, y, { align: 'center' });
    y += 30;

    // Contact
    doc.setFontSize(10).setFont('helvetica', 'normal');
    const contactInfo = `${cv.contact.phone} | ${cv.contact.email} | ${cv.contact.linkedin}`;
    doc.text(contactInfo, pageWidth / 2, y, { align: 'center' });
    y += 15;
    doc.setDrawColor(150, 150, 150);
    doc.line(margin, y, pageWidth - margin, y);
    y += 25;

    const addSection = (title: string, body: () => void) => {
        checkPageBreak(40);
        doc.setFontSize(12).setFont('helvetica', 'bold');
        doc.text(title.toUpperCase(), margin, y);
        y += 8;
        doc.setDrawColor(150, 150, 150);
        doc.line(margin, y, pageWidth - margin, y);
        y += 18;
        body();
        y += 18;
    };
    
    addSection("Professional Summary", () => {
        doc.setFontSize(10).setFont('helvetica', 'normal');
        const summaryLines = doc.splitTextToSize(cv.summary, maxLineWidth);
        checkPageBreak(summaryLines.length * 12);
        doc.text(summaryLines, margin, y);
        y += summaryLines.length * 12;
    });

    addSection("Work Experience", () => {
        cv.experience.forEach(exp => {
            checkPageBreak(60); 
            doc.setFontSize(11).setFont('helvetica', 'bold');
            doc.text(exp.role, margin, y);
            
            doc.setFontSize(10).setFont('helvetica', 'normal');
            const dateWidth = doc.getTextWidth(exp.dates);
            doc.text(exp.dates, pageWidth - margin - dateWidth, y);
            y += 14;

            doc.setFontSize(10).setFont('helvetica', 'italic');
            doc.text(exp.company, margin, y);
            y += 16;

            doc.setFont('helvetica', 'normal');
            exp.achievements.forEach(ach => {
                const achievementLines = doc.splitTextToSize(ach, maxLineWidth - 15);
                checkPageBreak(achievementLines.length * 12 + 5);
                doc.text('•', margin + 5, y);
                doc.text(achievementLines, margin + 15, y);
                y += achievementLines.length * 12 + 4; 
            });
            y += 10;
        });
    });

    addSection("Skills", () => {
        checkPageBreak(40);
        doc.setFontSize(10);
        const techLine = `Technical: ${cv.skills.technical.join(', ')}`;
        const techLines = doc.splitTextToSize(techLine, maxLineWidth);
        doc.setFont('helvetica', 'bold').text('Technical: ', margin, y);
        const techSkillsWidth = doc.getTextWidth('Technical: ');
        doc.setFont('helvetica', 'normal').text(cv.skills.technical.join(', '), margin + techSkillsWidth, y, { maxWidth: maxLineWidth - techSkillsWidth });
        y += techLines.length * 12 + 4;
        
        const softLine = `Soft: ${cv.skills.soft.join(', ')}`;
        const softLines = doc.splitTextToSize(softLine, maxLineWidth);
        doc.setFont('helvetica', 'bold').text('Soft: ', margin, y);
        const softSkillsWidth = doc.getTextWidth('Soft: ');
        doc.setFont('helvetica', 'normal').text(cv.skills.soft.join(', '), margin + softSkillsWidth, y, { maxWidth: maxLineWidth - softSkillsWidth });
        y += softLines.length * 12;
    });

    addSection("Education", () => {
        cv.education.forEach(edu => {
            checkPageBreak(30);
            doc.setFontSize(11).setFont('helvetica', 'bold');
            doc.text(edu.degree, margin, y);
            
            doc.setFontSize(10).setFont('helvetica', 'normal');
            const dateWidth = doc.getTextWidth(edu.dates);
            doc.text(edu.dates, pageWidth - margin - dateWidth, y);
            y += 14;

            doc.setFontSize(10).setFont('helvetica', 'italic');
            doc.text(edu.university, margin, y);
            y += 16;
        });
    });

    doc.save(`CV_${userName.replace(' ', '_')}_${companyName.replace(' ', '_')}.pdf`);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-shrink-0 flex items-center justify-between border-b border-[var(--color-border)] pb-3">
        <div className="flex space-x-2">
            <TabButton active={activeTab === 'cv'} onClick={() => setActiveTab('cv')}>CV</TabButton>
            <TabButton active={activeTab === 'coverLetter'} onClick={() => setActiveTab('coverLetter')}>Cover Letter</TabButton>
            <TabButton active={activeTab === 'feedback'} onClick={() => setActiveTab('feedback')}>Feedback</TabButton>
        </div>
        <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[var(--color-text-secondary)]">Download:</span>
             {activeTab === 'cv' && (
                <>
                    <DownloadButton onClick={handleDownloadCvAsPdf} format="PDF" />
                    <DownloadButton onClick={() => exportCvToWord(content.atsFriendlyCv, userName, companyName)} format="Word" />
                </>
             )}
             {activeTab === 'coverLetter' && (
                <>
                    <DownloadButton onClick={() => exportCoverLetterToPdf(content.coverLetter, userName, companyName)} format="PDF" />
                    <DownloadButton onClick={() => exportCoverLetterToWord(content.coverLetter, userName, companyName)} format="Word" />
                </>
             )}
        </div>
      </div>

      <div className="flex-grow overflow-y-auto mt-4 pr-2 -mr-4 pl-1 -ml-1 scrollbar-thin">
        {activeTab === 'cv' && (
            <div ref={cvDisplayRef}><CvContent cv={content.atsFriendlyCv} /></div>
        )}
        {activeTab === 'coverLetter' && (
            <div className="prose prose-invert prose-sm max-w-none p-4 bg-[var(--color-bg-primary)] rounded-lg">
                <h3 className="text-[var(--color-accent-primary)]">Cover Letter</h3>
                {content.coverLetter.split('\n').map((paragraph, index) => (
                    <p key={index} className="mb-4 last:mb-0">{paragraph || '\u00A0'}</p>
                ))}
            </div>
        )}
        {activeTab === 'feedback' && (
            <div className="prose prose-invert prose-sm max-w-none p-4 bg-[var(--color-bg-primary)] rounded-lg">
                <h3 className="text-[var(--color-accent-primary)]">Hiring Manager Feedback</h3>
                <FormattedFeedback text={content.feedback} />
            </div>
        )}
      </div>
    </div>
  );
};

export default ResultsDisplay;