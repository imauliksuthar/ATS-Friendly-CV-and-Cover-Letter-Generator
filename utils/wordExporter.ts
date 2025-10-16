import type { CVData } from '../types';

declare const docx: any;
declare const jspdf: any;

const A4_WIDTH_INCHES = 8.27;
const A4_HEIGHT_INCHES = 11.69;
const MARGIN_INCHES = 0.75;

// This function needs access to docx components
const createSection = (heading: string, children: any[]) => {
    // Destructure what's needed from the global docx object here
    const { Paragraph, TextRun, HeadingLevel } = docx;
    return [
        new Paragraph({
            children: [new TextRun({ text: heading, bold: true, allCaps: true, size: 24 })], // 12pt
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 100 },
            border: { bottom: { color: "auto", space: 1, value: "single", size: 6 } },
        }),
        ...children,
    ];
};

export const exportCvToWord = async (cv: CVData, userName: string, companyName: string) => {
    // Destructure docx here, just before it's needed, to ensure the global is defined.
    const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, convertInchesToTwip } = docx;

    const doc = new Document({
        styles: {
            paragraphStyles: [
                {
                    id: "normal",
                    name: "Normal",
                    basedOn: "Normal",
                    next: "Normal",
                    quickFormat: true,
                    run: {
                        font: "Calibri",
                        size: 22, // 11pt
                    },
                },
            ],
        },
        sections: [{
            properties: {
                page: {
                    margin: {
                        top: convertInchesToTwip(MARGIN_INCHES),
                        right: convertInchesToTwip(MARGIN_INCHES),
                        bottom: convertInchesToTwip(MARGIN_INCHES),
                        left: convertInchesToTwip(MARGIN_INCHES),
                    },
                    size: {
                        width: convertInchesToTwip(A4_WIDTH_INCHES),
                        height: convertInchesToTwip(A4_HEIGHT_INCHES),
                    },
                },
            },
            children: [
                new Paragraph({
                    children: [new TextRun({ text: cv.fullName, bold: true, size: 48 })], // 24pt
                    alignment: AlignmentType.CENTER,
                }),
                new Paragraph({
                    children: [
                        new TextRun({ text: `${cv.contact.phone} | ${cv.contact.email} | `, size: 20 }), // 10pt
                        new TextRun({ text: cv.contact.linkedin, style: "Hyperlink", size: 20 }), // 10pt
                    ],
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 200 },
                }),
                ...createSection("Professional Summary", [new Paragraph(cv.summary)]),
                ...createSection("Work Experience", cv.experience.flatMap(exp => [
                    new Paragraph({
                        children: [
                            new TextRun({ text: exp.role, bold: true }),
                            new TextRun({ text: `\t${exp.dates}`, bold: true }),
                        ],
                        tabStops: [{ type: "right", position: convertInchesToTwip(A4_WIDTH_INCHES - (MARGIN_INCHES * 2)) }],
                        spacing: { before: 150 }
                    }),
                    new Paragraph({
                        children: [new TextRun({ text: exp.company, italics: true })],
                    }),
                    ...exp.achievements.map(ach => new Paragraph({ text: ach, bullet: { level: 0 } }))
                ])),
                ...createSection("Skills", [
                    new Paragraph({
                        children: [
                            new TextRun({ text: "Technical: ", bold: true }),
                            new TextRun(cv.skills.technical.join(', ')),
                        ]
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: "Soft: ", bold: true }),
                            new TextRun(cv.skills.soft.join(', ')),
                        ]
                    }),
                ]),
                ...createSection("Education", cv.education.flatMap(edu => [
                     new Paragraph({
                        children: [
                            new TextRun({ text: edu.degree, bold: true }),
                            new TextRun({ text: `\t${edu.dates}` }),
                        ],
                        tabStops: [{ type: "right", position: convertInchesToTwip(A4_WIDTH_INCHES - (MARGIN_INCHES * 2)) }],
                        spacing: { before: 150 }
                    }),
                     new Paragraph({
                        children: [new TextRun({ text: edu.university, italics: true })],
                    }),
                ])),
            ],
        }],
    });

    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CV_${userName.replace(' ', '_')}_${companyName.replace(' ', '_')}.docx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};


export const exportCoverLetterToWord = async (coverLetter: string, userName: string, companyName: string) => {
    // Destructure docx here.
    const { Document, Packer, Paragraph, convertInchesToTwip } = docx;

    const doc = new Document({
        sections: [{
             properties: {
                page: {
                    margin: {
                        top: convertInchesToTwip(1),
                        right: convertInchesToTwip(1),
                        bottom: convertInchesToTwip(1),
                        left: convertInchesToTwip(1),
                    },
                },
            },
            children: coverLetter.split('\n').map(p => new Paragraph({ text: p, style: "normal", spacing: { after: 120 }})),
        }],
    });
    
    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Cover_Letter_${userName.replace(' ', '_')}_${companyName.replace(' ', '_')}.docx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};


export const exportCoverLetterToPdf = async (coverLetter: string, userName: string, companyName: string) => {
    const { jsPDF } = jspdf;
    const pdf = new jsPDF('p', 'pt', 'a4');
    
    pdf.setFont("times", "normal");
    pdf.setFontSize(12);

    const margin = 60;
    const pageWidth = pdf.internal.pageSize.getWidth();
    const usableWidth = pageWidth - (margin * 2);
    
    const lines = pdf.splitTextToSize(coverLetter, usableWidth);
    
    let y = margin;
    for (const line of lines) {
        if (y > pdf.internal.pageSize.getHeight() - margin) {
            pdf.addPage();
            y = margin;
        }
        pdf.text(line, margin, y);
        y += pdf.getLineHeight();
    }

    pdf.save(`Cover_Letter_${userName.replace(' ', '_')}_${companyName.replace(' ', '_')}.pdf`);
};