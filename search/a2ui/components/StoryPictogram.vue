<script setup>
import ai from '@carbon/pictograms/es/ai/index.js'
import application from '@carbon/pictograms/es/application/index.js'
import user from '@carbon/pictograms/es/user/index.js'
import conversation from '@carbon/pictograms/es/conversation/index.js'
import calendar from '@carbon/pictograms/es/calendar/index.js'
import time from '@carbon/pictograms/es/time/index.js'
import documentation from '@carbon/pictograms/es/documentation/index.js'
import security from '@carbon/pictograms/es/security/index.js'
import checklist from '@carbon/pictograms/es/review-checklist/index.js'
import repeat from '@carbon/pictograms/es/repeat/index.js'
import code from '@carbon/pictograms/es/code/index.js'
import components from '@carbon/pictograms/es/design-and-development--01/index.js'

defineProps({ name: String, size: { type: Number, default: 64 } })
const pictograms = {
  ai, application, user, conversation, calendar, time,
  documentation, security, checklist, repeat, code, components,
}
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 32 32"
    class="story-pictogram" fill="currentColor" aria-hidden="true">
    <path v-for="(part, index) in (pictograms[name]?.content || [])"
      :key="index" v-bind="part.attrs" />
  </svg>
</template>
