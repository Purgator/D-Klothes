import { ref } from 'vue'

const FAST_MODE_KEY = 'dklothes.fastMode'
const fastMode = ref(readFastMode())
function readFastMode(): boolean {
  try {
    return localStorage.getItem(FAST_MODE_KEY) === 'on'
  } catch {
    return false
  }
}

/**
 * Fast review preference (per device, stored in the browser, off by default): a swipe settles
 * "Give it away" in one gesture, up with "I want it", left with "No thanks", instead of asking.
 */
export function useFastMode() {
  function set(enabled: boolean) {
    fastMode.value = enabled
    try {
      localStorage.setItem(FAST_MODE_KEY, enabled ? 'on' : 'off')
    } catch {
      // Storage unavailable: the choice lasts for this session only.
    }
  }
  return { enabled: fastMode, set }
}
