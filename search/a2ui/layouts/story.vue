<script setup>
import { useNav, useSlideContext } from '@slidev/client'
import StoryScene from '../components/StoryScene.vue'
import CodeLesson from '../components/CodeLesson.vue'
import SequenceLesson from '../components/SequenceLesson.vue'
import StepTrail from '../components/StepTrail.vue'
import RoadmapScene from '../components/RoadmapScene.vue'
import talk from '../talk.config'
const { $frontmatter: slide, $page, $clicks } = useSlideContext()
const { total } = useNav()
</script>

<template>
  <div class="slidev-layout story" :class="{ 'story-cover': slide.scene === 'title', 'story-code': !!slide.lesson || !!slide.sequence, 'story-structured': slide.step != null }">
    <header class="story-header">
      <h1>{{ slide.title }}</h1>
      <div class="story-message"><h2>{{ slide.message }}</h2></div>
    </header>
    <StepTrail v-if="slide.step != null" :current="slide.step" />
    <main class="story-main"><SequenceLesson v-if="slide.sequence" :sequence="slide.sequence" :stage="$clicks" /><CodeLesson v-else-if="slide.lesson" :lesson="slide.lesson" :stage="$clicks" /><RoadmapScene v-else-if="slide.scene === 'roadmap'" /><StoryScene v-else :kind="slide.scene" :stage="$clicks" /></main>
    <p class="story-caption">{{ slide.caption }}</p>
    <footer class="story-footer">
      <span>{{ [talk.event, talk.presenter].filter(Boolean).join(' / ') || 'A2UI入門' }}</span>
      <span>{{ talk.researchedAt }} 調査 <a :href="slide.source" target="_blank" rel="noreferrer">出典</a></span>
      <span>{{ $page }} / {{ total }}</span>
    </footer>
  </div>
</template>

<style lang="scss" src="../story.scss"></style>
