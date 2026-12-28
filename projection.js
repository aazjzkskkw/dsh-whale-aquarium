/**
 * Durable, log-derived state for 鲸鱼娘鱼缸 (Whale Girl Aquarium).
 *
 * The aquarium is a read-only lens over the Session log:
 *   - tool/result → recent success/failure window (water murk)
 *   - job/registered | job/settled → active background jobs (fish)
 *   - todo/write → todo counts (seaweed)
 * Context pressure and output speed are read from the host's existing
 * `contextPressure` / `sessionStats` projections by the client, so this unit
 * only owns the tank telemetry that DSH does not already project.
 */

export const PROJECTION_KEY = 'whaleAquarium'
export const MODEL_PROJECTION_KEY = 'whaleModel'
export const USAGE_PROJECTION_KEY = 'whaleUsage'
export const RECENT_RESULTS = 20

const isRecord = value => typeof value === 'object' && value !== null && !Array.isArray(value)
const nonNegativeInt = value => Number.isInteger(value) && value >= 0
const finiteNumber = value => typeof value === 'number' && Number.isFinite(value)

function emptyState() {
  return {
    toolTotal: 0,
    toolFailed: 0,
    recent: [],
    jobTotal: 0,
    jobFailed: 0,
    jobs: {},
    completedTodos: 0,
    pendingTodos: 0,
    activeTodos: 0,
  }
}

function foldToolResult(state, event) {
  const message = event.data?.message
  const failed = message?.isError === true || event.data?.error !== undefined
  const recent = state.recent.concat(failed ? 1 : 0)
  if (recent.length > RECENT_RESULTS) recent.splice(0, recent.length - RECENT_RESULTS)
  return {
    ...state,
    toolTotal: state.toolTotal + 1,
    toolFailed: state.toolFailed + (failed ? 1 : 0),
    recent,
  }
}

function foldJobRegistered(state, event) {
  const data = event.data
  const id = typeof data?.jobId === 'string' && data.jobId !== '' ? data.jobId : null
  if (id === null) return state
  const label = typeof data.label === 'string' && data.label !== ''
    ? data.label
    : (typeof data.kind === 'string' && data.kind !== '' ? data.kind : 'job')
  const kind = typeof data.kind === 'string' && data.kind !== '' ? data.kind : 'job'
  return {
    ...state,
    jobs: {
      ...state.jobs,
      [id]: { label, kind, startedAt: finiteNumber(data.startedAt) ? data.startedAt : 0 },
    },
  }
}

function foldJobSettled(state, event) {
  const data = event.data
  const id = typeof data?.jobId === 'string' ? data.jobId : null
  const jobs = { ...state.jobs }
  if (id !== null) delete jobs[id]
  const failed = data?.status === 'failed'
  return {
    ...state,
    jobs,
    jobTotal: state.jobTotal + 1,
    jobFailed: state.jobFailed + (failed ? 1 : 0),
  }
}

function foldTodoWrite(state, event) {
  const todos = Array.isArray(event.data?.todos) ? event.data.todos : []
  let completed = 0
  let active = 0
  let pending = 0
  for (const item of todos) {
    const status = item?.status
    if (status === 'completed') completed += 1
    else if (status === 'in_progress') active += 1
    else pending += 1
  }
  return { ...state, completedTodos: completed, activeTodos: active, pendingTodos: pending }
}

function validJob(value) {
  return isRecord(value)
    && typeof value.label === 'string'
    && typeof value.kind === 'string'
    && finiteNumber(value.startedAt)
}

const stateSchema = {
  parse(value) {
    if (!isRecord(value)
      || !nonNegativeInt(value.toolTotal) || !nonNegativeInt(value.toolFailed)
      || !Array.isArray(value.recent) || value.recent.length > RECENT_RESULTS
      || !value.recent.every(entry => entry === 0 || entry === 1)
      || !nonNegativeInt(value.jobTotal) || !nonNegativeInt(value.jobFailed)
      || !isRecord(value.jobs) || !Object.values(value.jobs).every(validJob)
      || !nonNegativeInt(value.completedTodos)
      || !nonNegativeInt(value.pendingTodos)
      || !nonNegativeInt(value.activeTodos)) {
      throw new TypeError('invalid whaleAquarium projection state')
    }
    return value
  },
}

/** Build the Session projection definition. */
export function createWhaleAquariumProjection() {
  return {
    key: PROJECTION_KEY,
    stateVersion: 1,
    stateSchema,
    init: () => emptyState(),
    apply(state, event) {
      switch (event.type) {
        case 'tool/result':
          return foldToolResult(state, event)
        case 'job/registered':
          return foldJobRegistered(state, event)
        case 'job/settled':
          return foldJobSettled(state, event)
        case 'todo/write':
          return foldTodoWrite(state, event)
        default:
          return state
      }
    },
    wire: {
      viewSchema: stateSchema,
      // The state is plain JSON and only changes when a folded value changes;
      // returning it directly preserves reference equality for unchanged ticks.
      view: state => state,
      summary: false,
    },
  }
}

function emptyModelState() {
  return { provider: null, model: null, updatedAt: null }
}

function foldModelIdentity(state, provider, model, time) {
  if (typeof model !== 'string' || model === '') return state
  const nextProvider = typeof provider === 'string' && provider !== '' ? provider : null
  if (nextProvider === state.provider && model === state.model) return state
  return { provider: nextProvider, model, updatedAt: finiteNumber(time) ? time : null }
}

function foldRequestHeader(state, event) {
  const config = event.data?.header?.config
  return foldModelIdentity(state, config?.provider, config?.model, event.time)
}

function foldAssistantMessageModel(state, event) {
  const source = event.data?.message?.source
  if (!source || source.kind !== 'model') return state
  return foldModelIdentity(state, source.provider, source.model, event.time)
}

const modelStateSchema = {
  parse(value) {
    if (!isRecord(value)
      || !(value.provider === null || typeof value.provider === 'string')
      || !(value.model === null || typeof value.model === 'string')
      || !(value.updatedAt === null || finiteNumber(value.updatedAt))) {
      throw new TypeError('invalid whaleModel projection state')
    }
    return value
  },
}

/**
 * Model identity independent of the optional dsh-status-bar plugin. It folds
 * the requested model from `request/header` (so the first in-flight turn shows
 * it before any reply) and the model recorded on each assistant message.
 */
export function createWhaleModelProjection() {
  return {
    key: MODEL_PROJECTION_KEY,
    stateVersion: 1,
    stateSchema: modelStateSchema,
    init: () => emptyModelState(),
    apply(state, event) {
      switch (event.type) {
        case 'request/header':
          return foldRequestHeader(state, event)
        case 'assistant/message':
          return foldAssistantMessageModel(state, event)
        default:
          return state
      }
    },
    wire: {
      viewSchema: modelStateSchema,
      view: state => state,
      summary: false,
    },
  }
}

function emptyUsageState() {
  return { models: {} }
}

function usageNumber(value) {
  return finiteNumber(value) && value > 0 ? value : 0
}

function foldAssistantMessageUsage(state, event) {
  const usage = event.data?.usage
  const source = event.data?.message?.source
  if (!isRecord(usage) || !source || source.kind !== 'model') return state
  const model = typeof source.model === 'string' && source.model !== '' ? source.model : null
  if (model === null) return state
  const current = state.models[model] ?? { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 }
  const next = {
    input: current.input + usageNumber(usage.inputTokens),
    cacheRead: current.cacheRead + usageNumber(usage.cacheReadTokens),
    cacheWrite: current.cacheWrite + usageNumber(usage.cacheWriteTokens),
    output: current.output + usageNumber(usage.outputTokens),
  }
  if (next.input === current.input && next.cacheRead === current.cacheRead
    && next.cacheWrite === current.cacheWrite && next.output === current.output) {
    return state
  }
  return { models: { ...state.models, [model]: next } }
}

function validUsageBucket(value) {
  return isRecord(value)
    && finiteNumber(value.input) && value.input >= 0
    && finiteNumber(value.cacheRead) && value.cacheRead >= 0
    && finiteNumber(value.cacheWrite) && value.cacheWrite >= 0
    && finiteNumber(value.output) && value.output >= 0
}

const usageStateSchema = {
  parse(value) {
    if (!isRecord(value) || !isRecord(value.models)
      || !Object.values(value.models).every(validUsageBucket)) {
      throw new TypeError('invalid whaleUsage projection state')
    }
    return value
  },
}

/**
 * Whole-session token usage per model, folded from committed assistant
 * messages. It mirrors the priceable `models` map consumed by the cost
 * estimator, so cost works even when `dsh-status-bar` is not enabled.
 */
export function createWhaleUsageProjection() {
  return {
    key: USAGE_PROJECTION_KEY,
    stateVersion: 1,
    stateSchema: usageStateSchema,
    init: () => emptyUsageState(),
    apply(state, event) {
      return event.type === 'assistant/message' ? foldAssistantMessageUsage(state, event) : state
    },
    wire: {
      viewSchema: usageStateSchema,
      view: state => state,
      summary: false,
    },
  }
}

function percent(ratio) {
  if (!Number.isFinite(ratio)) return '—'
  return `${Math.round(Math.max(0, Math.min(1, ratio)) * 100)}%`
}

function formatTokens(value) {
  const n = Number(value)
  if (!Number.isFinite(n) || n <= 0) return '0'
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(Math.round(n))
}

/** Plain-text report for the `/tank` command. */
export function formatTankReport(state, pressure) {
  const used = Number(pressure?.pressureTokens ?? pressure?.projectedTokens ?? 0)
  const window = Number(pressure?.contextWindow ?? 0)
  const water = window > 0 ? percent(used / window) : '未知'
  const recent = Array.isArray(state.recent) ? state.recent : []
  const failed = recent.reduce((sum, entry) => sum + (entry === 1 ? 1 : 0), 0)
  const failureRate = recent.length > 0 ? failed / recent.length : 0
  const jobs = Object.values(state.jobs ?? {})
  const lines = [
    '🐋 鲸鱼娘鱼缸 · 当前会话',
    `水位：${water}${window > 0 ? `（${formatTokens(used)} / ${formatTokens(window)} tokens）` : '（还没拿到上下文窗口）'}`,
    `水浊：最近 ${recent.length} 次工具调用翻车 ${failed} 次（${percent(failureRate)}）`,
    `鱼群：后台任务 ${jobs.length} 条${jobs.length > 0 ? `（${jobs.map(job => job.label).join('、')}）` : ''}`,
    `水草：已完成 todo ${state.completedTodos ?? 0} 个，进行中 ${state.activeTodos ?? 0} 个，待办 ${state.pendingTodos ?? 0} 个`,
  ]
  if (window > 0 && used / window >= 0.9) lines.push('状态：水位告急！快换水：压缩上下文或开新会话。')
  else if (failureRate >= 0.35) lines.push('状态：水都浑了，鲸鱼娘戴上了氧气罩。')
  else if (window > 0 && used / window >= 0.7) lines.push('状态：水快满了，鲸鱼娘有点挤。')
  else if (jobs.length > 0) lines.push('状态：鱼群活跃，鲸鱼娘在点名。')
  else lines.push('状态：水清鱼欢，鲸鱼娘很满意。')
  lines.push(`说明：只读观察，不调用模型、不联网、不打断会话。`)
  return lines.join('\n')
}
