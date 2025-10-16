declare const pdfjsLib: any;
declare const mammoth: any;

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js`;

const parsePdf = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let textContent = '';
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const text = await page.getTextContent();
        textContent += text.items.map((item: any) => item.str).join(' ');
        textContent += '\n\n'; // Page separator
    }
    return textContent;
};

const parseDocx = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
};

export const parseFiles = async (files: FileList): Promise<{ fileName: string, text: string }[]> => {
    const parsingPromises = Array.from(files).map(async (file) => {
        let text = '';
        if (file.type === 'application/pdf') {
            text = await parsePdf(file);
        } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || file.type === 'application/msword') {
            text = await parseDocx(file);
        } else {
            console.warn(`Unsupported file type: ${file.type}. File will be ignored.`);
        }
        return { fileName: file.name, text };
    });

    const results = await Promise.all(parsingPromises);
    return results.filter(result => result.text.trim() !== '');
};