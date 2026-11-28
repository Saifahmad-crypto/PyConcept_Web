const MISSED_QUESTIONS_KEY = 'pyverse_missed_questions_v1';

export function getMissedQuestionIds(): string[] {
  try {
    const raw = localStorage.getItem(MISSED_QUESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function recordMissedQuestionId(questionId: string): void {
  try {
    const current = getMissedQuestionIds();
    if (!current.includes(questionId)) {
      localStorage.setItem(MISSED_QUESTIONS_KEY, JSON.stringify([...current, questionId].slice(-50)));
    }
  } catch {
    // ignore storage errors
  }
}

export function clearMissedQuestionId(questionId: string): void {
  try {
    const current = getMissedQuestionIds();
    const next = current.filter((id) => id !== questionId);
    localStorage.setItem(MISSED_QUESTIONS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}
