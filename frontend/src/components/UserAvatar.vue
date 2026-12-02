<script setup lang="ts">
import { computed } from 'vue'
import { avatarFor } from '../lib/avatar'

const props = defineProps<{ username: string }>()
const avatar = computed(() => avatarFor(props.username))
</script>

<template>
  <span class="avatar" :style="{ background: avatar.color }" aria-hidden="true">{{ avatar.initial }}</span>
</template>

<style scoped>
.avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  color: #ffffff;
  font-weight: 700;
  font-size: 0.9375rem;
  line-height: 1;
  user-select: none;
}
</style>
