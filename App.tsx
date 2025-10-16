import React, { useState, useCallback, useEffect } from 'react';
import { generateCvAndCoverLetter } from './services/geminiService';
import { parseFiles } from './utils/fileParser';
import type { GeneratedContent, Profile } from './types';
import Header from './components/Header';
import UserInputForm from './components/UserInputForm';
import ResultsDisplay from './components/ResultsDisplay';
import Loader from './components/Loader';

const THEMES = [
  { id: 'theme-midnight-dusk', name: 'Midnight Dusk' },
  { id: 'theme-luxe-graphite', name: 'Luxe Graphite' },
  { id: 'theme-emerald-grove', name: 'Emerald Grove' },
  { id: 'theme-royal-amethyst', name: 'Royal Amethyst' },
  { id: 'theme-crimson-executive', name: 'Crimson Executive' },
];

const App: React.FC = () => {
  const [companyName, setCompanyName] = useState<string>('');
  const [jobRole, setJobRole] = useState<string>('');
  const [jobDescription, setJobDescription] = useState<string>('');

  const [profiles, setProfiles] = useState<Record<string, Profile>>({
    'Default Profile': { name: 'Default Profile', cvs: [] },
  });
  const [activeProfileName, setActiveProfileName] = useState<string>('Default Profile');
  const [theme, setTheme] = useState<string>(THEMES[0].id);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);

  useEffect(() => {
    try {
      const storedProfiles = localStorage.getItem('userProfiles');
      if (storedProfiles) {
        const parsedProfiles = JSON.parse(storedProfiles);
        const firstProfileKey = Object.keys(parsedProfiles)[0];
        
        if (firstProfileKey && typeof parsedProfiles[firstProfileKey].cv === 'string') {
            // Old format detected, migrate to new format
            const newProfiles: Record<string, Profile> = {};
            for (const key in parsedProfiles) {
                newProfiles[key] = {
                    name: parsedProfiles[key].name,
                    cvs: parsedProfiles[key].cv ? [{ fileName: "migrated_cv.txt", text: parsedProfiles[key].cv }] : []
                };
            }
            setProfiles(newProfiles);
            if(Object.keys(newProfiles).length > 0) {
              setActiveProfileName(firstProfileKey);
            }
        } else if (Object.keys(parsedProfiles).length > 0) {
            setProfiles(parsedProfiles);
            setActiveProfileName(firstProfileKey);
        }
      }
      const storedTheme = localStorage.getItem('appTheme');
      if (storedTheme) {
        setTheme(storedTheme);
      }
    } catch (e) {
        console.error("Failed to parse from localStorage", e);
        localStorage.removeItem('userProfiles');
        localStorage.removeItem('appTheme');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('userProfiles', JSON.stringify(profiles));
  }, [profiles]);

  useEffect(() => {
    document.documentElement.className = theme;
    localStorage.setItem('appTheme', theme);
  }, [theme]);
  
  const activeProfile = profiles[activeProfileName];

  const handleFilesChange = useCallback(async (files: FileList) => {
    if (files.length === 0) return;
    setIsParsing(true);
    setError(null);
    try {
      const newCvs = await parseFiles(files);
      setProfiles(prev => {
        const currentProfile = prev[activeProfileName];
        const existingFileNames = new Set(currentProfile.cvs.map(cv => cv.fileName));
        const uniqueNewCvs = newCvs.filter(cv => !existingFileNames.has(cv.fileName));
        
        return {
          ...prev,
          [activeProfileName]: { 
            ...currentProfile, 
            cvs: [...currentProfile.cvs, ...uniqueNewCvs] 
          },
        };
      });
    } catch (e) {
      console.error(e);
      setError('Failed to parse one or more files.');
    } finally {
      setIsParsing(false);
    }
  }, [activeProfileName]);

  const handleClearCVs = useCallback(() => {
    setProfiles(prev => ({
      ...prev,
      [activeProfileName]: { ...prev[activeProfileName], cvs: [] },
    }));
  }, [activeProfileName]);

  const handleDeleteCv = useCallback((fileName: string) => {
    setProfiles(prev => {
        const currentProfile = prev[activeProfileName];
        return {
            ...prev,
            [activeProfileName]: {
                ...currentProfile,
                cvs: currentProfile.cvs.filter(cv => cv.fileName !== fileName)
            }
        }
    })
  }, [activeProfileName]);

  const handleEditProfile = useCallback((oldName: string, newName: string) => {
    if (!newName || newName === oldName || profiles[newName]) {
      return;
    }
    setProfiles(prev => {
      const newProfiles = { ...prev };
      const profileData = newProfiles[oldName];
      delete newProfiles[oldName];
      newProfiles[newName] = { ...profileData, name: newName };
      return newProfiles;
    });
    if (activeProfileName === oldName) {
      setActiveProfileName(newName);
    }
  }, [profiles, activeProfileName]);

  const handleDeleteProfile = useCallback((profileNameToDelete: string) => {
    setProfiles(prev => {
      const newProfiles = { ...prev };
      delete newProfiles[profileNameToDelete];
      
      if (activeProfileName === profileNameToDelete) {
         const remainingKeys = Object.keys(newProfiles);
         setActiveProfileName(remainingKeys.length > 0 ? remainingKeys[0] : 'Default Profile');
         if(remainingKeys.length === 0){
             newProfiles['Default Profile'] = { name: 'Default Profile', cvs: [] };
         }
      }

      return newProfiles;
    });
  }, [activeProfileName]);

  const handleGenerate = useCallback(async () => {
    const cvText = activeProfile?.cvs.map(cv => cv.text).join('\n\n--- CV SEPARATOR ---\n\n');
    if (!companyName || !jobRole || !cvText || !jobDescription) {
      setError("Please fill in all fields and upload at least one CV for the selected profile.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedContent(null);

    try {
      const result = await generateCvAndCoverLetter(companyName, jobRole, cvText, jobDescription);
      setGeneratedContent(result);
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? `An error occurred: ${e.message}` : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [companyName, jobRole, activeProfile, jobDescription]);

  const isFormValid = companyName && jobRole && activeProfile?.cvs?.length > 0 && jobDescription;

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] font-sans transition-colors duration-500">
      <Header 
        themes={THEMES}
        currentTheme={theme}
        onThemeChange={setTheme}
      />
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <UserInputForm
            companyName={companyName}
            setCompanyName={setCompanyName}
            jobRole={jobRole}
            setJobRole={setJobRole}
            jobDescription={jobDescription}
            setJobDescription={setJobDescription}
            onGenerate={handleGenerate}
            isLoading={isLoading || isParsing}
            isFormValid={!!isFormValid}
            onFilesChange={handleFilesChange}
            onClearCVs={handleClearCVs}
            onDeleteCv={handleDeleteCv}
            isParsing={isParsing}
            profiles={profiles}
            activeProfileName={activeProfileName}
            onProfileChange={setActiveProfileName}
            onEditProfile={handleEditProfile}
            onDeleteProfile={handleDeleteProfile}
          />

          <div className="bg-[var(--color-bg-secondary)] rounded-2xl shadow-2xl p-6 relative min-h-[600px] flex flex-col border border-[var(--color-border)]">
            {isLoading && (
              <div className="absolute inset-0 bg-[var(--color-bg-secondary)] bg-opacity-75 flex items-center justify-center rounded-2xl z-10">
                <Loader />
              </div>
            )}
            {error && (
              <div className="flex items-center justify-center h-full">
                <div className="text-center text-red-400">
                  <h3 className="text-xl font-bold">Error</h3>
                  <p className="mt-2">{error}</p>
                </div>
              </div>
            )}
            {!isLoading && !error && !generatedContent && (
               <div className="flex items-center justify-center h-full">
                <div className="text-center text-[var(--color-text-secondary)]">
                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="mt-2 text-lg font-medium text-[var(--color-text-primary)]">Your tailored documents will appear here</h3>
                    <p className="mt-1 text-sm">Fill out the form, click "Do your Magic", and get your CV and Cover Letter in PDF or Word format.</p>
                </div>
              </div>
            )}
            {generatedContent && (
              <ResultsDisplay content={generatedContent} companyName={companyName} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;