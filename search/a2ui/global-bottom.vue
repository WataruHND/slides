<script setup>
import { useNav } from '@slidev/client'
import { onBeforeUnmount, onMounted } from 'vue'

const { next, hasNext, isPlaying, isPrintMode } = useNav()
function advance(event) {
  const target = event.target
  if (!isPlaying.value || isPrintMode.value || !hasNext.value) return
  if (event.defaultPrevented || event.button !== 0) return
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  if (!(target instanceof Element) || !target.closest('#slideshow .slidev-page')) return
  if (target.closest('a,button,input,select,textarea,label,summary,[role="button"],[contenteditable]')) return
  if (window.getSelection()?.toString()) return
  void next()
}
onMounted(() => document.addEventListener('click', advance))
onBeforeUnmount(() => document.removeEventListener('click', advance))
</script>

<template><span hidden aria-hidden="true" /></template>
