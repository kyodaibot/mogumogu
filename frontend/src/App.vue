<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { session } from './session'
import { errorMessage } from './lib/messages'
import LocaleSwitch from './components/LocaleSwitch.vue'
import MealTray from './components/MealTray.vue'
import UserAvatar from './components/UserAvatar.vue'
import { t } from './i18n'

const router = useRouter()
const route = useRoute()
const loggingOut = ref(false)
const logoutError = ref('')

// The account menu (avatar, top right): the page links and logout. It opens
// on mouse hover, and on click or tap for touch and keyboard users; Escape,
// a click outside or moving to another page closes it.
const menuOpen = ref(false)
const account = ref<HTMLElement>()
const trigger = ref<HTMLButtonElement>()

function hover(e: PointerEvent, open: boolean) {
  if (e.pointerType === 'mouse') menuOpen.value = open
}

function closeMenu(refocus = false) {
  menuOpen.value = false
  if (refocus) trigger.value?.focus()
}

function onDocumentPointerDown(e: PointerEvent) {
  if (menuOpen.value && !account.value?.contains(e.target as Node)) closeMenu()
}

function onFocusOut(e: FocusEvent) {
  if (!account.value?.contains(e.relatedTarget as Node | null)) closeMenu()
}

onMounted(() => document.addEventListener('pointerdown', onDocumentPointerDown))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocumentPointerDown))
watch(() => route.fullPath, () => closeMenu())

async function logout() {
  loggingOut.value = true
  logoutError.value = ''
  try {
    await session.logout()
    closeMenu()
    await router.push('/login')
  } catch (err) {
    logoutError.value = errorMessage(err)
  } finally {
    loggingOut.value = false
  }
}
</script>

<template>
  <header class="app-header">
    <RouterLink to="/" class="brand">
      <MealTray :filled="['breakfast', 'lunch', 'dinner', 'snack']" size="md" />
      <span class="wordmark">mogumogu</span>
    </RouterLink>
    <div class="tools">
      <div
        v-if="session.state.user"
        ref="account"
        class="account"
        @pointerenter="hover($event, true)"
        @pointerleave="hover($event, false)"
        @focusout="onFocusOut"
        @keydown.esc="closeMenu(true)"
      >
        <button
          ref="trigger"
          type="button"
          class="account-trigger"
          aria-controls="account-menu"
          :aria-expanded="menuOpen"
          :aria-label="t.nav.accountMenu(session.state.user.username)"
          @click="menuOpen = !menuOpen"
        >
          <UserAvatar :username="session.state.user.username" />
          <span class="username">{{ session.state.user.username }}</span>
          <svg class="chevron" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <div v-show="menuOpen" id="account-menu" class="account-menu">
          <div class="menu-card">
            <div class="menu-head">
              <UserAvatar :username="session.state.user.username" />
              <span class="menu-name" :title="session.state.user.username">{{ session.state.user.username }}</span>
              <span class="tier" :class="session.state.user.tier" :title="t.nav.tierTitle">{{ t.nav.tiers[session.state.user.tier] }}</span>
            </div>
            <nav>
              <RouterLink v-if="session.state.hasProfile" to="/">{{ t.nav.calendar }}</RouterLink>
              <RouterLink to="/profile">{{ t.nav.profile }}</RouterLink>
            </nav>
            <button type="button" class="menu-logout" :disabled="loggingOut" @click="logout">
              {{ loggingOut ? t.nav.loggingOut : t.nav.logout }}
            </button>
          </div>
        </div>
      </div>
      <LocaleSwitch />
    </div>
  </header>
  <p v-if="logoutError" class="banner error logout-error" role="alert">{{ logoutError }}</p>
  <RouterView />
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 1.25rem;
  background: color-mix(in srgb, var(--paper) 92%, transparent);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--line);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-right: auto;
  color: inherit;
  text-decoration: none;
  border-radius: 8px;
}

.wordmark {
  font-family: var(--font-num);
  font-weight: 800;
  font-size: 1.1875rem;
  letter-spacing: -0.02em;
}

.tools {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}

.account {
  position: relative;
  min-width: 0;
}

.account-trigger {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  padding: 0.1875rem 0.5rem 0.1875rem 0.1875rem;
  border: 1px solid transparent;
  border-radius: 999px;
  background: none;
  color: var(--ink-soft);
}

.account-trigger:hover:not(:disabled),
.account-trigger[aria-expanded='true'] {
  background: var(--surface);
  border-color: var(--line);
}

.username {
  font-size: var(--fs-small);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 10rem;
}

.chevron {
  flex: none;
  transition: transform 0.15s;
}

.account-trigger[aria-expanded='true'] .chevron {
  transform: rotate(180deg);
}

/* Starts right under the trigger (its top padding bridges the gap), so the
   pointer can move into it without the hover ending. */
.account-menu {
  position: absolute;
  top: 100%;
  right: 0;
  z-index: 30;
  min-width: 13rem;
  padding-top: 0.375rem;
}

.menu-card {
  overflow: hidden;
  border: 1px solid var(--line-strong);
  border-radius: 12px;
  background: var(--paper);
  box-shadow: 0 12px 28px rgb(31 42 38 / 0.16);
}

.menu-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 0.875rem;
  border-bottom: 1px solid var(--line);
}

.menu-name {
  flex: 1;
  min-width: 0;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* The account tier, beside the username in the menu. */
.tier {
  flex: none;
  padding: 0.05rem 0.4rem;
  border-radius: 999px;
  background: var(--surface);
  color: var(--ink-soft);
  font-size: var(--fs-small);
  font-weight: 600;
  line-height: 1.4;
}

.tier.pro {
  background: var(--primary-soft);
  color: var(--primary);
}

nav {
  display: flex;
  flex-direction: column;
  padding: 0.375rem;
}

nav a,
.menu-logout {
  display: block;
  padding: 0.5rem 0.625rem;
  border-radius: 8px;
  color: var(--ink);
  font-weight: 500;
  text-align: left;
  text-decoration: none;
  white-space: nowrap;
}

nav a:hover {
  background: var(--surface);
}

nav a.router-link-exact-active {
  color: var(--primary);
  background: var(--primary-soft);
}

.menu-logout {
  width: 100%;
  border: none;
  border-top: 1px solid var(--line);
  border-radius: 0;
  padding: 0.75rem 1rem;
  background: none;
  color: var(--bad);
}

.menu-logout:hover:not(:disabled) {
  background: var(--bad-soft);
}

.logout-error {
  margin: 0.75rem 1.25rem;
}

@media (max-width: 560px) {
  .app-header {
    padding: 0.5rem 1rem;
    gap: 0.5rem;
  }

  .wordmark {
    font-size: 1.0625rem;
  }

  .tools {
    gap: 0.5rem;
  }

  /* Only the avatar beside the brand; the name is in the open menu. */
  .username,
  .chevron {
    display: none;
  }

  .account-trigger {
    padding: 0.125rem;
  }
}
</style>
