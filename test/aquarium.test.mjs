import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import {
  createWhaleAquariumProjection,
  createWhaleModelProjection,
  createWhaleUsageProjection,
  formatTankReport,
  MODEL_PROJECTION_KEY,
  PROJECTION_KEY,
  RECENT_RESULTS,
  USAGE_PROJECTION_KEY,
} from '../projection.js';
import { apply } from '../index.js';

const def = createWhaleAquariumProjection();
let state = def.init({}, 0);
let seq = 0;
const append = (type, data) => {
  const event = { type, seq: seq++, time: 1000 + seq, data };
  state = def.apply(state, event);
  return event;
};

assert.equal(PROJECTION_KEY, 'whaleAquarium');
assert.equal(def.key, PROJECTION_KEY);
assert.doesNotThrow(() => def.stateSchema.parse(state));

// Tool results: success and failure feed the recent window.
append('tool/result', { turn: 1, message: { toolCallId: 'a', isError: false } });
append('tool/result', { turn: 1, message: { toolCallId: 'b', isError: true } });
append('tool/result', { turn: 1, message: { toolCallId: 'c' }, error: { code: 'BOOM' } });
assert.equal(state.toolTotal, 3);
assert.equal(state.toolFailed, 2);
assert.deepEqual(state.recent, [0, 1, 1]);

// The recent window caps at RECENT_RESULTS while totals keep accumulating.
for (let i = 0; i < RECENT_RESULTS + 5; i += 1) {
  append('tool/result', { turn: 1, message: { toolCallId: 'x' + i, isError: i % 2 === 0 } });
}
assert.equal(state.recent.length, RECENT_RESULTS);
assert.equal(state.toolTotal, 3 + RECENT_RESULTS + 5);

// Background jobs: registered while running, removed when settled.
append('job/registered', { jobId: 'job-1', kind: 'bash', label: 'npm test', startedAt: 100 });
append('job/registered', { jobId: 'job-2', kind: 'bash', label: 'build', startedAt: 200 });
assert.deepEqual(Object.keys(state.jobs).sort(), ['job-1', 'job-2']);
append('job/settled', { jobId: 'job-1', kind: 'bash', label: 'npm test', status: 'failed', startedAt: 100, finishedAt: 300 });
assert.deepEqual(Object.keys(state.jobs), ['job-2']);
assert.equal(state.jobTotal, 1);
assert.equal(state.jobFailed, 1);

// Todo counts come from the latest whole-list snapshot.
append('todo/write', { todos: [
  { content: 'write tests', status: 'completed' },
  { content: 'run tests', status: 'in_progress' },
  { content: 'publish', status: 'pending' },
] });
assert.deepEqual(
  { done: state.completedTodos, active: state.activeTodos, pending: state.pendingTodos },
  { done: 1, active: 1, pending: 1 },
);

// Unrelated events keep the state and view references.
const before = state;
append('turn/start', { turn: 2 });
assert.equal(state, before);
assert.equal(def.wire.view(state), def.wire.view(before));
assert.doesNotThrow(() => def.wire.viewSchema.parse(def.wire.view(state)));

// Text report.
const report = formatTankReport(state, { pressureTokens: 64000, contextWindow: 100000 });
assert.match(report, /鲸鱼娘鱼缸/);
assert.match(report, /水位：64%/);
assert.match(report, /鱼群：后台任务 1 条（build）/);
assert.match(report, /水草：已完成 todo 1 个/);
assert.match(formatTankReport(state, undefined), /水位：未知/);

// Model projection: request/header shows the model before the first reply,
// and assistant/message keeps the latest actual model.
const modelDef = createWhaleModelProjection();
assert.equal(MODEL_PROJECTION_KEY, 'whaleModel');
assert.equal(modelDef.key, MODEL_PROJECTION_KEY);
let modelState = modelDef.init({}, 0);
assert.doesNotThrow(() => modelDef.stateSchema.parse(modelState));
modelState = modelDef.apply(modelState, {
  type: 'request/header',
  seq: 1,
  time: 2000,
  data: { header: { config: { provider: 'a300', model: 'deepseek-v4.1' } } },
});
assert.deepEqual(modelState, { provider: 'a300', model: 'deepseek-v4.1', updatedAt: 2000 });
modelState = modelDef.apply(modelState, {
  type: 'assistant/message',
  seq: 2,
  time: 2100,
  data: { message: { source: { kind: 'model', provider: 'a300', model: 'deepseek-v4.2' } } },
});
assert.equal(modelState.model, 'deepseek-v4.2');
modelState = modelDef.apply(modelState, {
  type: 'assistant/message',
  seq: 3,
  time: 2200,
  data: { message: { source: { kind: 'user' } } },
});
assert.equal(modelState.model, 'deepseek-v4.2');
assert.doesNotThrow(() => modelDef.wire.viewSchema.parse(modelDef.wire.view(modelState)));

// Usage projection: per-model token buckets for the client-side cost estimate.
const usageDef = createWhaleUsageProjection();
assert.equal(USAGE_PROJECTION_KEY, 'whaleUsage');
assert.equal(usageDef.key, USAGE_PROJECTION_KEY);
let usageState = usageDef.init({}, 0);
usageState = usageDef.apply(usageState, {
  type: 'assistant/message',
  seq: 1,
  time: 3000,
  data: {
    usage: { inputTokens: 100, cacheReadTokens: 20, cacheWriteTokens: 5, outputTokens: 30 },
    message: { source: { kind: 'model', provider: 'a300', model: 'deepseek-v4.1' } },
  },
});
usageState = usageDef.apply(usageState, {
  type: 'assistant/message',
  seq: 2,
  time: 3100,
  data: {
    usage: { inputTokens: 50, cacheReadTokens: 10, outputTokens: 15 },
    message: { source: { kind: 'model', provider: 'a300', model: 'deepseek-v4.1' } },
  },
});
usageState = usageDef.apply(usageState, {
  type: 'assistant/message',
  seq: 3,
  time: 3200,
  data: { usage: { inputTokens: 999 }, message: { source: { kind: 'user' } } },
});
assert.deepEqual(usageState, {
  models: { 'deepseek-v4.1': { input: 150, cacheRead: 30, cacheWrite: 5, output: 45 } },
});
assert.doesNotThrow(() => usageDef.wire.viewSchema.parse(usageDef.wire.view(usageState)));

// Host plugin: /tank command is registered and uses the tokenMeter if present.
const commands = new Map();
const hostProjections = [];
const tokenMeter = {
  contextPressure(session) {
    assert.ok(session);
    return { pressureTokens: 64000, contextWindow: 100000 };
  },
};
const ctx = {
  effect(cb) { const d = cb(); return () => { if (typeof d === 'function') d(); }; },
  sessionProjections: { async register(definition) { hostProjections.push(definition); return { stateOf: () => state }; } },
  commands: { register(definition) { commands.set(definition.name, definition); return () => {}; } },
  get(name) { return name === 'tokenMeter' ? tokenMeter : undefined; },
};
await apply(ctx);
assert.deepEqual(
  hostProjections.map(definition => definition.key),
  [PROJECTION_KEY, MODEL_PROJECTION_KEY, USAGE_PROJECTION_KEY],
);
assert.deepEqual([...commands.keys()], ['tank']);
const owner = { session: { id: 's1' } };
const result = commands.get('tank').handler({
  commandId: 'cmd-1',
  agent: owner,
  rawInput: '',
  attachments: [],
  signal: new AbortController().signal,
});
assert.equal(result.kind, 'success');
assert.match(result.text, /水位：64%/);
assert.match(result.text, /鱼群：后台任务 1 条（build）/);
assert.match(result.text, /水草：已完成 todo 1 个/);

// Client layout: the whale, data bubbles, fish, seaweed and bubbles all render
// inside the single `.wa-tank` aquarium rather than in a separate side panel.
const clientSource = readFileSync(new URL('../client.js', import.meta.url), 'utf8');
let clientModule = null;
vm.runInNewContext(clientSource, {
  window: { __ModuleLoader__: { load(module) { clientModule = module; } } },
}, { filename: 'client.js' });
assert.ok(clientModule);
const reactStub = {
  createElement(type, props, ...children) {
    return { type, props: props ?? {}, children: children.flat(Infinity).filter((child) => child !== null && child !== undefined && child !== false) };
  },
  useEffect() {},
  useRef(value) { return { current: value }; },
  useState(initial) { return [typeof initial === 'function' ? initial() : initial, () => {}]; },
};
const clientPlugin = clientModule.factory((id) => {
  assert.equal(id, 'react');
  return reactStub;
});
assert.deepEqual(Array.from(clientPlugin.inject), ['slots', 'locale']);
let AquariumDock = null;
clientPlugin.apply({
  effect(run) { run(); },
  locale: { register() { return () => {}; }, bind() { return (key) => key; } },
  slots: {
    inject(name, setup) { assert.equal(name, 'conversation.input.dock'); setup(); },
    register(descriptor, component) {
      assert.equal(descriptor.id, 'whale-aquarium');
      AquariumDock = component;
      return () => {};
    },
  },
});
assert.ok(AquariumDock);
const projections = {
  whaleAquarium: {
    toolTotal: 25,
    toolFailed: 1,
    recent: Array.from({ length: 20 }, (_, index) => (index === 19 ? 1 : 0)),
    jobs: { 'job-1': { kind: 'bash', label: 'npm test' } },
    completedTodos: 2,
    activeTodos: 1,
    pendingTodos: 1,
  },
  contextPressure: { pressureTokens: 50000, contextWindow: 100000 },
  sessionStats: { turns: 2, steps: 8, llmMs: 12000, toolMs: 3000, ttftMs: 800, ttftSteps: 2, decodeMs: 5000, decodeTokens: 600 },
  tokenUsage: { uncachedInputTokens: 1000, cacheReadTokens: 4000, outputTokens: 600 },
  whaleModel: { provider: 'deepseek', model: 'deepseek-v4.1' },
  sessionModel: undefined,
  whaleUsage: {
    models: { 'deepseek-v4.1': { input: 1000, cacheRead: 4000, cacheWrite: 0, output: 600 } },
  },
  sessionUsage: undefined,
};
const subagents = {};
for (let index = 0; index < 3; index += 1) {
  subagents['sub-' + index] = {
    id: 'sub-' + index,
    origin: 'subagent',
    parentId: 's1',
    running: true,
    displayTitle: '子代理' + String(index + 1),
  };
}
const vnode = AquariumDock({
  sessionId: 's1',
  t: null,
  useProjection(key) { return projections[key]; },
  useSessions(selector) {
    return selector({ byId: { s1: { displayTitle: '测试会话', cwd: '/tmp/demo' }, ...subagents } });
  },
  useSession(selector) { return selector({ running: true, lastAgentError: null }); },
  useChat(selector) { return selector({ nodes: new Map(), order: [] }); },
  useInput(selector) { return selector({ queue: [] }); },
});
const descendants = (node) => {
  if (Array.isArray(node)) return node.flatMap(descendants);
  if (!node || typeof node !== 'object' || typeof node.type !== 'string') return [];
  return [node].concat(node.children.flatMap(descendants));
};
const byClass = (root, className) => descendants(root).filter((node) => node.props.className === className);
const tank = byClass(vnode, 'wa-tank');
assert.equal(tank.length, 1);
assert.equal(byClass(vnode, 'wa-tag').length, 16, 'no data bubbles render outside the tank');
assert.equal(byClass(tank[0], 'wa-tag').length, 16, 'all 16 data bubbles stay inside the tank');
const tagIcons = byClass(tank[0], 'wa-tag-icon');
assert.equal(tagIcons.length, 16);
assert.ok(tagIcons.every(node => node.children.length === 1 && node.children[0].type === 'img'), 'every info bubble renders a whale-girl info icon image');
const tagIconImgs = descendants(tank[0]).filter(node => node.props.className === 'wa-tag-icon-img');
assert.equal(tagIconImgs.length, 16);
assert.ok(tagIconImgs.every(node => node.props.src.startsWith('data:image/webp;base64,')));
assert.equal(new Set(tagIconImgs.map(node => node.props.src)).size, 16, 'each info bubble has its own whale-girl icon');
assert.equal(byClass(tank[0], 'wa-whale').length, 1);
const fishNodes = byClass(tank[0], 'wa-fish');
assert.equal(fishNodes.length, 3);
assert.ok(fishNodes.every(node => node.type === 'img' && node.props.src.startsWith('data:image/webp;base64,')));
assert.equal(new Set(fishNodes.map(node => node.props.src)).size, 3, 'every fish uses a different chibi sprite');
const fishLabels = byClass(tank[0], 'wa-fish-label').map(node => node.children.join(''));
assert.deepEqual(fishLabels, ['子代理 · 子代理1', '子代理 · 子代理2', '子代理 · 子代理3'], 'only running subagents spawn fish');
assert.ok(!fishLabels.some(label => label.includes('npm test')), 'background jobs do not spawn fish');
assert.equal(byClass(tank[0], 'wa-fish-item').length, 3);
assert.equal(byClass(tank[0], 'wa-weed').length, 2);
assert.equal(byClass(tank[0], 'wa-bubble').length, 6);
assert.equal(byClass(tank[0], 'wa-bed').length, 1);
assert.equal(byClass(tank[0], 'wa-tags').length, 1);
assert.equal(byClass(tank[0], 'wa-toggle').length, 1);
assert.equal(byClass(vnode, 'wa-root')[0].props['data-builtin-dock'], 'hide');
const tagValues = descendants(tank[0]).filter(node => node.props.className === 'wa-tag-value').map(node => node.children.join(''));
const tagLabels = descendants(tank[0]).filter(node => node.props.className === 'wa-tag-label').map(node => node.children.join(''));
assert.ok(tagLabels.includes('子代理'), 'the jobs cell is relabelled as subagents');
assert.ok(!tagLabels.includes('任务'), 'no visible data cell still says jobs');
const subagentCell = descendants(tank[0]).filter(node => node.props.className === 'wa-tag').find(node => node.children[1].children.join('') === '子代理');
assert.equal(subagentCell.children[2].children.join(''), '3', 'the subagent cell counts only running subagents');
assert.ok(tagValues.includes('deepseek-v4.1'), 'model comes from the plugin’s own projection');
assert.ok(tagValues.includes('≈¥0.0070'), 'cost comes from the plugin’s own usage projection');
const styleText = descendants(vnode).filter((node) => node.type === 'style').flatMap((node) => node.children).join('');
assert.match(styleText, /\.wa-tags\{[^}]*display:grid/);
assert.match(styleText, /\.wa-tag-icon\{[^}]*width:24px;height:24px/);
assert.match(styleText, /\.wa-scene\{[^}]*position:absolute;inset:0/);
assert.match(styleText, /\.wa-root\{[^}]*order:2/);
assert.match(styleText, /\[data-composer-dock\]\{display:none;\}/);
assert.doesNotMatch(styleText, /\.wa-sand/);

console.log('whale-aquarium tests passed');
