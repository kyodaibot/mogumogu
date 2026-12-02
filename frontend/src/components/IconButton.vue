<script setup lang="ts">
// A small icon-only button for row actions (edit, delete). The label stays
// as aria-label for screen readers and as title for a hover tooltip.
defineProps<{
  icon: 'edit' | 'delete'
  label: string
  disabled?: boolean
}>()
</script>

<template>
  <button
    type="button"
    class="link icon-button"
    :class="{ danger: icon === 'delete' }"
    :aria-label="label"
    :title="label"
    :disabled="disabled"
  >
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <template v-if="icon === 'edit'">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </template>
      <template v-else>
        <path d="M3 6h18" />
        <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        <path d="M10 11v6M14 11v6" />
      </template>
    </svg>
  </button>
</template>

<style scoped>
.icon-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.375rem;
  line-height: 0;
}
</style>
