/**
 * 鲸鱼娘鱼缸 (Whale Girl Aquarium) — Host half.
 *
 * Registers the `whaleAquarium` session projection and a `/tank` command for a
 * text report. The visual aquarium lives in the Web client; this half never
 * calls a model or touches other plugins' data beyond optional read-only
 * services.
 */

import {
  createWhaleAquariumProjection,
  createWhaleModelProjection,
  createWhaleUsageProjection,
  formatTankReport,
} from './projection.js'

export const name = 'whale-aquarium'
export const inject = ['commands', 'sessionProjections']

function success(text) {
  return { kind: 'success', text }
}

export async function apply(ctx) {
  const projection = await ctx.sessionProjections.register(createWhaleAquariumProjection())
  await ctx.sessionProjections.register(createWhaleModelProjection())
  await ctx.sessionProjections.register(createWhaleUsageProjection())

  ctx.effect(() => ctx.commands.register({
    name: 'tank',
    description: '鲸鱼娘鱼缸：查看当前会话的水位、水浊、鱼群和水草',
    handler(invocation) {
      const session = invocation.agent.session
      let state
      try {
        state = projection.stateOf(session)
      } catch (cause) {
        return { kind: 'error', text: `🐋 鱼缸暂时读不到状态：${cause instanceof Error ? cause.message : String(cause)}` }
      }
      let pressure
      try {
        const tokenMeter = typeof ctx.get === 'function' ? ctx.get('tokenMeter') : undefined
        pressure = tokenMeter !== undefined && typeof tokenMeter.contextPressure === 'function'
          ? tokenMeter.contextPressure(session)
          : undefined
      } catch {
        pressure = undefined
      }
      return success(formatTankReport(state, pressure))
    },
  }), 'whale-aquarium: /tank command')
}
