async function request(url, body) {
  const response = await fetch(url, {
    ...(body === undefined ? {} : {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)}),
    signal: AbortSignal.timeout(10000)
  });
  let data;
  try { data = await response.json(); } catch { throw new Error('The server did not return conversation data.'); }
  if (!response.ok) { const error = new Error(data.error || 'Request failed.'); error.status = response.status; throw error; }
  return data;
}
export const start = () => request('/api/conversation');
export const resume = path => request('/api/resume', {path});
export const choose = (path, choiceId) => request('/api/choice', {path,choiceId});
const key = 'fossil-hunter-v1';
export function savedPath() {
  try { const saved = JSON.parse(localStorage.getItem(key)); return Array.isArray(saved) ? saved : null; } catch { return null; }
}
export function savePath(path) {
  try { localStorage.setItem(key, JSON.stringify(path)); return true; } catch { return false; }
}
