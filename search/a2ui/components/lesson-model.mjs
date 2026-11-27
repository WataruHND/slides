// Only the message/part subset shown in the talk. This is not an A2UI SDK.
const copy = value => value === undefined ? undefined : JSON.parse(JSON.stringify(value))
const segments = path => path === '/' ? [] : path.split('/').slice(1).map(s => s.replace(/~1/g, '/').replace(/~0/g, '~'))

export function setValueAtPath(data, path, value) {
  const keys = segments(path)
  if (!keys.length) throw new Error('Root replacement must be applied as a message')
  let target = data
  for (const key of keys.slice(0, -1)) {
    if (['__proto__', 'constructor', 'prototype'].includes(key)) throw new Error('Unsafe path')
    target = target[key] ??= {}
  }
  const key = keys.at(-1)
  if (['__proto__', 'constructor', 'prototype'].includes(key)) throw new Error('Unsafe path')
  if (value === null) delete target[key]
  else target[key] = copy(value)
}

export function resolveValue(state, value) {
  if (value && typeof value === 'object' && '@path' in value) {
    return segments(value['@path']).reduce((v, key) => v?.[key], state.data)
  }
  return value
}

export function applyMessages(messages) {
  let state = { id: '', components: {}, data: {} }
  for (const message of messages) {
    if (message.createSurface) {
      const m = message.createSurface
      state = { id: m.surfaceId, components: {}, data: copy(m.dataModel || {}) }
      for (const component of m.components || []) state.components[component.id] = copy(component)
    } else if (message.updateComponents) {
      const m = message.updateComponents
      if (m.surfaceId !== state.id) throw new Error('Unknown surface')
      for (const component of m.components) state.components[component.id] = copy(component)
    } else if (message.updateDataModel) {
      const m = message.updateDataModel
      if (m.surfaceId !== state.id) throw new Error('Unknown surface')
      if (!m.path || m.path === '/') state.data = copy(m.value)
      else setValueAtPath(state.data, m.path, m.value)
    } else {
      throw new Error('Unsupported lesson message')
    }
  }
  return state
}

export function resolveAction(state, componentId, timestamp) {
  const event = state.components[componentId]?.action?.event
  if (!event) throw new Error('No event on component')
  const context = Object.fromEntries(Object.entries(event.context || {}).map(([key, value]) => [key, copy(resolveValue(state, value))]))
  return { version: '1.0', action: { name: event.name, surfaceId: state.id, sourceComponentId: componentId, timestamp, context } }
}
