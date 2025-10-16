import React, { useState, useEffect, useCallback } from 'react';
import type { Profile } from '../types';

interface FileUploadFieldProps {
  onFilesChange: (files: FileList) => void;
  isParsing: boolean;
  id: string;
}

const FileUploadField: React.FC<FileUploadFieldProps> = ({ onFilesChange, isParsing, id }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      onFilesChange(e.target.files);
      e.target.value = ''; // Reset input to allow re-uploading the same file
    }
  };

  return (
    <div className="mt-2">
      <label htmlFor={id} className="relative cursor-pointer bg-[var(--color-bg-tertiary)] rounded-lg font-medium text-[var(--color-accent-primary)] hover:text-[var(--color-text-primary)] focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-[var(--color-bg-primary)] focus-within:ring-[var(--color-accent-primary)] w-full flex justify-center px-4 py-2 border-2 border-dashed border-[var(--color-border)] hover:border-[var(--color-accent-primary)] transition">
        {isParsing ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            Parsing...
          </span>
        ) : (
          <span>Add CVs (PDF or Word)</span>
        )}
        <input 
            id={id} 
            name={id} 
            type="file" 
            className="sr-only" 
            multiple 
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" 
            onChange={handleFileChange} 
            disabled={isParsing} />
      </label>
    </div>
  );
};


interface ProfileManagerProps {
  profiles: Record<string, Profile>;
  activeProfileName: string;
  onProfileChange: (name: string) => void;
  onEditProfile: (oldName: string, newName: string) => void;
  onDeleteProfile: (name: string) => void;
  onFilesChange: (files: FileList) => void;
  onClearCVs: () => void;
  onDeleteCv: (fileName: string) => void;
  isParsing: boolean;
}

const ProfileManager: React.FC<ProfileManagerProps> = ({ profiles, activeProfileName, onProfileChange, onEditProfile, onDeleteProfile, onFilesChange, onClearCVs, onDeleteCv, isParsing }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(activeProfileName);

  const activeProfile = profiles[activeProfileName];

  useEffect(() => {
    if (!isEditing) {
      setEditedName(activeProfileName);
    }
  }, [activeProfileName, isEditing]);
  
  const handleSaveEdit = () => {
    if (editedName.trim() && editedName.trim() !== activeProfileName) {
      onEditProfile(activeProfileName, editedName.trim());
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (Object.keys(profiles).length > 1) {
        if (window.confirm(`Are you sure you want to delete the "${activeProfileName}" profile? This will delete all associated CVs.`)) {
            onDeleteProfile(activeProfileName);
        }
    } else {
        alert("You cannot delete the only profile.");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (isEditing) handleSaveEdit();
    }
    if (e.key === 'Escape') {
      if (isEditing) setIsEditing(false);
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">Current Job Profile</label>
      <div className="flex gap-2">
        {isEditing ? (
           <input
              type="text"
              value={editedName}
              onChange={(e) => setEditedName(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-grow w-full bg-[var(--color-bg-tertiary)] border border-[var(--color-accent-primary)] rounded-lg px-4 py-2 text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-primary)] transition"
              autoFocus
            />
        ) : (
          <select
            value={activeProfileName}
            onChange={(e) => onProfileChange(e.target.value)}
            className="flex-grow appearance-none w-full bg-[var(--color-bg-tertiary)] border border-[var(--color-border)] rounded-lg px-4 py-2 text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-primary)] transition"
          >
            {Object.keys(profiles).map(name => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        )}
        
        {isEditing ? (
             <button onClick={handleSaveEdit} className="px-4 bg-gradient-to-r from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] text-white font-semibold rounded-lg">Save</button>
        ) : (
          <>
            <button onClick={() => setIsEditing(true)} className="px-3 py-2 bg-[var(--color-bg-tertiary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-accent-primary)] transition" title="Edit profile name">
                <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
            </button>
             <button onClick={handleDelete} className="px-3 py-2 bg-[var(--color-bg-tertiary)] border border-[var(--color-border)] rounded-lg text-[var(--color-text-secondary)] hover:text-red-400 hover:border-red-400 transition" title="Delete profile">
                <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg>
            </button>
          </>
        )}
      </div>
      <div className="mt-4 p-4 bg-[var(--color-bg-primary)] rounded-lg border border-[var(--color-border)]">
        <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-medium text-[var(--color-text-secondary)]">Base CVs for "{activeProfileName}"</h3>
            {activeProfile?.cvs?.length > 0 && (
                <button onClick={onClearCVs} className="text-xs text-[var(--color-text-secondary)] hover:text-red-400 transition">Clear All</button>
            )}
        </div>
        {activeProfile?.cvs?.length > 0 ? (
            <ul className="space-y-2 max-h-32 overflow-y-auto scrollbar-thin pr-2">
                {activeProfile.cvs.map(cv => (
                    <li key={cv.fileName} className="flex items-center justify-between bg-[var(--color-bg-tertiary)] p-2 rounded-md text-sm">
                        <span className="truncate text-[var(--color-text-primary)]" title={cv.fileName}>{cv.fileName}</span>
                        <button onClick={() => onDeleteCv(cv.fileName)} className="ml-2 text-[var(--color-text-secondary)] hover:text-red-400 transition" title="Delete CV">
                            <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                        </button>
                    </li>
                ))}
            </ul>
        ) : (
            <p className="text-xs text-center text-[var(--color-text-secondary)] py-2">Upload your base CVs for this profile.</p>
        )}
        <FileUploadField onFilesChange={onFilesChange} isParsing={isParsing} id="active-profile-file-upload" />
      </div>
    </div>
  );
};


interface UserInputFormProps {
  companyName: string;
  setCompanyName: (value: string) => void;
  jobRole: string;
  setJobRole: (value: string) => void;
  jobDescription: string;
  setJobDescription: (value: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
  isFormValid: boolean;
  onFilesChange: (files: FileList) => void;
  onClearCVs: () => void;
  onDeleteCv: (fileName: string) => void;
  isParsing: boolean;
  profiles: Record<string, Profile>;
  activeProfileName: string;
  onProfileChange: (name: string) => void;
  onEditProfile: (oldName: string, newName: string) => void;
  onDeleteProfile: (name: string) => void;
}

const InputField: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder: string }> = ({ label, value, onChange, placeholder }) => (
    <div>
        <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">{label}</label>
        <input
            type="text"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className="w-full bg-[var(--color-bg-tertiary)] border border-[var(--color-border)] rounded-lg px-4 py-2 text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-primary)] transition"
        />
    </div>
);

const TextAreaField: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; placeholder: string; rows: number }> = ({ label, value, onChange, placeholder, rows }) => (
    <div>
        <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">{label}</label>
        <textarea
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            rows={rows}
            className="w-full bg-[var(--color-bg-tertiary)] border border-[var(--color-border)] rounded-lg px-4 py-2 text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-primary)] transition resize-y scrollbar-thin"
        />
    </div>
);

const UserInputForm: React.FC<UserInputFormProps> = (props) => {
  const {
    companyName, setCompanyName, jobRole, setJobRole, jobDescription, setJobDescription,
    onGenerate, isLoading, isFormValid, onFilesChange, onClearCVs, onDeleteCv, isParsing,
    profiles, activeProfileName, onProfileChange, onEditProfile, onDeleteProfile
  } = props;

  return (
    <div className="bg-[var(--color-bg-secondary)] rounded-2xl shadow-2xl p-6 flex flex-col gap-6 border border-[var(--color-border)]">
      <ProfileManager
        profiles={profiles}
        activeProfileName={activeProfileName}
        onProfileChange={onProfileChange}
        onEditProfile={onEditProfile}
        onDeleteProfile={onDeleteProfile}
        onFilesChange={onFilesChange}
        onClearCVs={onClearCVs}
        onDeleteCv={onDeleteCv}
        isParsing={isParsing}
      />
      <div className="border-t border-[var(--color-border)]"></div>
      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-bold text-[var(--color-text-primary)] -mb-2">Your & Job Details</h2>
        <InputField label="Target Company Name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="e.g., FinTech Corp" />
        <InputField label="Job Role You Are Applying For" value={jobRole} onChange={(e) => setJobRole(e.target.value)} placeholder="e.g., Senior Business Analyst" />
        <TextAreaField 
          label="Target Job Description" 
          value={jobDescription} 
          onChange={(e) => setJobDescription(e.target.value)} 
          placeholder="Paste the job description here..."
          rows={8}
        />
      </div>
      <button
        onClick={onGenerate}
        disabled={isLoading || !isFormValid}
        className="w-full mt-auto bg-gradient-to-r from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] text-white font-bold py-3 px-4 rounded-lg shadow-lg hover:shadow-[0_0_20px_var(--color-accent-glow)] transition-all duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {isParsing ? 'Parsing...' : 'Generating...'}
          </>
        ) : (
          'Do your Magic'
        )}
      </button>
    </div>
  );
};

export default UserInputForm;