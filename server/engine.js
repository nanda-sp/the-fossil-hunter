import { readFileSync } from 'node:fs';
const story = JSON.parse(readFileSync(new URL('./data/story.json', import.meta.url), 'utf8'));
export const MAX_PATH = 32;
export class ConversationError extends Error {}
const owns = (obj, key) => Object.hasOwn(obj, key);

// The client sends only choice IDs. Everything else is derived from the JSON on the server.
function available(node, state) {
  return (node.choices ?? []).filter(choice =>
    (!choice.missing || !state.discoveries.includes(choice.missing)) &&
    (!choice.minimum || state.discoveries.length >= choice.minimum));
}
export function replay(path = []) {
  if (!Array.isArray(path) || path.length > MAX_PATH || path.some(id => typeof id !== 'string' || !/^[a-z-]{1,40}$/.test(id))) {
    throw new ConversationError('Invalid conversation history.');
  }
  const state = { discoveries: [], correct: 0, answered: 0, credit: null };
  const transcript = [];
  let nodeId = story.start;
  function enter() {
    const node = story.nodes[nodeId];
    if (node.award && !state.discoveries.includes(node.award)) state.discoveries.push(node.award);
    transcript.push({ speaker: 'Mary', text: node.text, sources: (node.sources ?? []).map(id => story.sources[id]) });
  }
  enter();
  for (const id of path) {
    const choice = available(story.nodes[nodeId], state).find(c => c.id === id);
    if (!choice) throw new ConversationError('That choice is not available here.');
    transcript.push({speaker:'You', text:choice.label});
    if (typeof choice.correct === 'boolean') { state.answered++; if (choice.correct) state.correct++; }
    if (typeof choice.credit === 'boolean') state.credit = choice.credit;
    nodeId = choice.next;
    enter();
  }
  const node = story.nodes[nodeId];
  const ending = node.ending ? {
    title: state.discoveries.length === 3 ? 'Complete field notebook' : 'An expedition begun',
    reflection: state.credit ? 'You recognised the collector’s contribution.' : 'Your label overlooked the collector’s contribution.'
  } : null;
  return { version: story.version, path: [...path], nodeId, chapter: node.chapter, transcript,
    choices: available(node, state).map(({id,label}) => ({id,label})),
    discoveries: state.discoveries.map(id => ({id,...story.discoveries[id]})),
    totalDiscoveries: Object.keys(story.discoveries).length, correct:state.correct, answered:state.answered, ending,
    sources: Object.values(story.sources) };
}
export function advance(path, choiceId) {
  const current = replay(path);
  if (!current.choices.some(choice => choice.id === choiceId)) throw new ConversationError('That choice is not available here.');
  return replay([...path, choiceId]);
}

// Fail early if a developer makes a broken reference in story.json.
export function validateStory() {
  if (!owns(story.nodes, story.start)) throw new Error('Missing start node');
  for (const [id, node] of Object.entries(story.nodes)) {
    if (!node.text || !node.chapter || (!node.ending && !node.choices?.length) || (node.ending && node.choices?.length)) throw new Error(`Invalid node ${id}`);
    const seen = new Set();
    for (const choice of node.choices ?? []) {
      if (seen.has(choice.id) || !owns(story.nodes, choice.next) || !choice.label || !/^[a-z-]{1,40}$/.test(choice.id)) throw new Error(`Invalid choice in ${id}`);
      seen.add(choice.id);
      if (choice.missing && !owns(story.discoveries, choice.missing)) throw new Error(`Unknown discovery in ${id}`);
    }
    for (const source of node.sources ?? []) if (!owns(story.sources, source)) throw new Error(`Unknown source in ${id}`);
    if (node.award && !owns(story.discoveries, node.award)) throw new Error(`Unknown award in ${id}`);
  }
  for (const item of Object.values(story.discoveries)) if (!owns(story.sources, item.source)) throw new Error('Unknown discovery source');
  return true;
}
validateStory();
