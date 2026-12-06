export const DRAFT_KEY = 'melodix.editor-draft';
export const WORKSPACE_KEY = 'melodix.editor-workspace';
export const TUTORIAL_WORKSPACE_KEY = 'melodix.tutorial-workspace';
export const MAX_SOURCE_BYTES = 64 * 1024;
export const MAX_INPUT_BYTES = 16 * 1024;
export const byteLength = text => new TextEncoder().encode(text).length;

export function validDraft(value) {
  return value && typeof value.code === 'string' && byteLength(value.code) <= MAX_SOURCE_BYTES;
}

export function loadDraft() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null');
    return validDraft(draft) ? { ...draft, input: typeof draft.input === 'string' ? draft.input : '' } : null;
  } catch { return null; }
}

export function exportFilename(name) {
  const stem = name.replace(/\.mix$/i, '').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  return `${stem || 'mi-composicion'}.mix`;
}
