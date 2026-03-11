const STORAGE_KEY = 'signup_submissions';

export interface SignupSubmission {
  id: string;
  data: Record<string, string>;
  submittedAt: string;
}

export function getSubmissions(): SignupSubmission[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveSubmission(data: Record<string, string>): SignupSubmission {
  const submissions = getSubmissions();
  const submission: SignupSubmission = {
    id: crypto.randomUUID(),
    data,
    submittedAt: new Date().toISOString(),
  };
  submissions.unshift(submission);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
  return submission;
}
