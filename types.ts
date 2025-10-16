export interface Experience {
  role: string;
  company: string;
  dates: string;
  achievements: string[];
}

export interface Education {
  degree: string;
  university: string;
  dates: string;
}

export interface CVData {
  fullName: string;
  contact: {
    phone: string;
    email: string;
    linkedin: string;
  };
  summary: string;
  experience: Experience[];
  skills: {
    technical: string[];
    soft: string[];
  };
  education: Education[];
}

export interface GeneratedContent {
  atsFriendlyCv: CVData;
  coverLetter: string;
  feedback: string;
}

export interface Profile {
  name: string;
  cvs: { fileName: string; text: string }[];
}