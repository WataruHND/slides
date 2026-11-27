import { ref, watch } from 'vue'

export function useBookingState(stage, active) {
  const time = ref('19:00')
  const sent = ref('')
  watch([stage, active], ([now, visible], [before, wasVisible] = []) => {
    if (!visible) {
      time.value = '19:00'
      sent.value = ''
    } else if (now < 1) {
      sent.value = ''
    } else if (!wasVisible || (before ?? 0) < 1) {
      sent.value = time.value
    }
  }, { immediate: true })
  return { time, sent }
}
