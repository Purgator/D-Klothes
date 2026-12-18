<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { VOTE_EMOJI, isGive } from '@/lib/votes'
import { errorKey } from '@/lib/errors'
import { haptic, useToast } from '@/composables/useToast'
import type { VoteType } from '@/types/database'

const props = defineProps<{
  itemId: string
  current: VoteType | null
  vote: (itemId: string, next: VoteType | null) => Promise<void>
}>()
const { t } = useI18n()
const toast = useToast()
const busy = ref(false)
const error = ref<string | null>(null)

// "Give it away" is not an advice by itself: it opens the second question, and the advice is
// saved once that one is answered ("I want it" or "No thanks").
const asking = ref(false)
watch(() => props.itemId, () => (asking.value = false))
const giving = computed(() => isGive(props.current))
const showWantChoice = computed(() => asking.value || giving.value)

async function choose(next: VoteType) {
  if (busy.value) return
  busy.value = true
  error.value = null
  try {
    const removing = props.current === next
    await props.vote(props.itemId, removing ? null : next)
    asking.value = false
    haptic()
    toast.show(removing ? t('toast.voteRemoved') : t('toast.voteSaved'), { emoji: removing ? '↩️' : VOTE_EMOJI[next] })
  } catch (err) {
    error.value = errorKey(err)
  } finally {
    busy.value = false
  }
}

function onKeep() {
  asking.value = false
  void choose('keep')
}
// Tapping "Give it away" again takes the advice back, like the other buttons.
function onGive() {
  if (props.current && giving.value) void choose(props.current)
  else asking.value = !asking.value
}

const button = 'flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-stone-200 bg-white px-1 py-2 text-xs font-semibold text-stone-700 transition active:scale-95 disabled:opacity-50'
</script>

<template>
  <div>
    <div class="grid grid-cols-2 gap-2" role="group" :aria-label="t('vote.prompt')">
      <button
        type="button"
        class="min-h-20 aria-pressed:border-letgo-500 aria-pressed:bg-letgo-500 aria-pressed:text-white"
        :class="[button, asking && !giving ? 'border-letgo-500' : '']"
        :aria-pressed="giving"
        :aria-expanded="showWantChoice"
        :disabled="busy"
        @click="onGive"
      >
        <span class="text-2xl" aria-hidden="true">{{ VOTE_EMOJI.let_go }}</span>
        <span class="leading-tight">{{ t('vote.let_go') }}</span>
      </button>
      <button
        type="button"
        class="min-h-20 aria-pressed:border-keep-500 aria-pressed:bg-keep-500 aria-pressed:text-white"
        :class="button"
        :aria-pressed="current === 'keep'"
        :disabled="busy"
        @click="onKeep"
      >
        <span class="text-2xl" aria-hidden="true">{{ VOTE_EMOJI.keep }}</span>
        <span class="leading-tight">{{ t('vote.keep') }}</span>
      </button>
    </div>

    <div v-if="showWantChoice" class="mt-3 rounded-2xl bg-stone-50 p-3" role="group" :aria-label="t('vote.wantPrompt')">
      <p class="mb-2 text-center text-sm font-semibold" aria-hidden="true">{{ t('vote.wantPrompt') }}</p>
      <div class="grid grid-cols-2 gap-2">
        <button
          type="button"
          class="min-h-12 aria-pressed:border-want-500 aria-pressed:bg-want-500 aria-pressed:text-white"
          :class="button"
          :aria-pressed="current === 'want'"
          :disabled="busy"
          @click="choose('want')"
        >
          <span><span aria-hidden="true">{{ VOTE_EMOJI.want }}</span> {{ t('vote.want') }}</span>
        </button>
        <button
          type="button"
          class="min-h-12 aria-pressed:border-stone-700 aria-pressed:bg-stone-700 aria-pressed:text-white"
          :class="button"
          :aria-pressed="current === 'let_go'"
          :disabled="busy"
          @click="choose('let_go')"
        >
          {{ t('vote.noThanks') }}
        </button>
      </div>
    </div>

    <p v-if="current" class="mt-2 text-center text-xs text-stone-500">
      {{ t('vote.yourVote', { vote: current === 'keep' ? t('vote.keep') : current === 'want' ? t('vote.giveAndWant') : t('vote.giveNoThanks') }) }} · {{ t('vote.tapToRemove') }}
    </p>
    <p v-if="error" class="alert-error mt-2" role="alert">{{ t(error) }}</p>
  </div>
</template>
