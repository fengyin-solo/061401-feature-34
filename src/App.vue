<script setup lang="ts">
import { computed } from 'vue'
import StatusPanel from '@/components/StatusPanel.vue'
import ActionButtons from '@/components/ActionButtons.vue'
import EventLog from '@/components/EventLog.vue'
import GameOverModal from '@/components/GameOverModal.vue'
import { useGame } from '@/composables/useGame'

const {
  state,
  highScore,
  highRecordMoment,
  currentRecordMoment,
  isNewRecordSession,
  showNewRecordToast,
  canPerformAction,
  gatherWood,
  gatherStone,
  hunt,
  drink,
  restart,
  getRecordSummary,
} = useGame()

const isNewRecord = computed(() => isNewRecordSession.value && !state.value.isGameOver)
</script>

<template>
  <div class="min-h-screen bg-game-bg text-white">
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-0 left-1/4 w-96 h-96 bg-green-900/10 rounded-full blur-3xl"></div>
      <div class="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-900/10 rounded-full blur-3xl"></div>
    </div>

    <Transition name="toast">
      <div
        v-if="showNewRecordToast && currentRecordMoment && !state.isGameOver"
        class="fixed top-8 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-yellow-500 to-amber-500 text-gray-900 px-8 py-4 rounded-2xl shadow-2xl shadow-yellow-500/30"
      >
        <div class="text-center">
          <div class="text-3xl mb-1">🏆</div>
          <p class="font-bold text-xl">新纪录！第 {{ currentRecordMoment.turn }} 回合</p>
          <p class="text-sm opacity-80">{{ currentRecordMoment.action }} · {{ currentRecordMoment.eventText }}</p>
        </div>
      </div>
    </Transition>

    <div class="relative z-10 max-w-6xl mx-auto px-4 py-8">
      <header class="text-center mb-8">
        <h1 class="text-4xl font-bold mb-2 bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 bg-clip-text text-transparent">
          🏕️ 荒野生存
        </h1>
        <p class="text-gray-400">在恶劣的荒野中尽可能生存更久</p>
      </header>

      <div class="flex justify-center gap-8 mb-8">
        <div class="bg-game-card/80 backdrop-blur px-6 py-3 rounded-xl border border-game-border">
          <span class="text-gray-400 text-sm">当前回合</span>
          <p class="text-2xl font-bold text-white tabular-nums">{{ state.turn }}</p>
        </div>
        <div
          class="bg-game-card/80 backdrop-blur px-6 py-3 rounded-xl border transition-all duration-300"
          :class="isNewRecord ? 'border-yellow-500/50 shadow-lg shadow-yellow-500/10' : 'border-game-border'"
        >
          <span class="text-gray-400 text-sm">最高纪录</span>
          <p class="text-2xl font-bold text-yellow-400 tabular-nums">🏆 {{ highScore }}</p>
          <div v-if="highRecordMoment" class="text-xs text-gray-500 mt-1">
            记录于「{{ highRecordMoment.action }}」回合
          </div>
        </div>
      </div>

      <div v-if="isNewRecord && currentRecordMoment" class="max-w-2xl mx-auto mb-8">
        <div class="bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border border-yellow-500/30 rounded-2xl p-5">
          <div class="flex items-center gap-3 mb-3">
            <span class="text-2xl">🌟</span>
            <h3 class="text-lg font-bold text-yellow-400">正在创造新纪录！</h3>
          </div>
          <div class="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
            <div class="bg-black/20 rounded-lg p-2 text-center">
              <div class="text-xs text-gray-400">生命</div>
              <div class="text-lg font-bold text-red-400">{{ currentRecordMoment.health }}</div>
            </div>
            <div class="bg-black/20 rounded-lg p-2 text-center">
              <div class="text-xs text-gray-400">饥饿</div>
              <div class="text-lg font-bold text-orange-400">{{ currentRecordMoment.hunger }}</div>
            </div>
            <div class="bg-black/20 rounded-lg p-2 text-center">
              <div class="text-xs text-gray-400">口渴</div>
              <div class="text-lg font-bold text-blue-400">{{ currentRecordMoment.thirst }}</div>
            </div>
            <div class="bg-black/20 rounded-lg p-2 text-center">
              <div class="text-xs text-gray-400">木材</div>
              <div class="text-lg font-bold text-amber-400">{{ currentRecordMoment.wood }}</div>
            </div>
            <div class="bg-black/20 rounded-lg p-2 text-center">
              <div class="text-xs text-gray-400">石头</div>
              <div class="text-lg font-bold text-gray-300">{{ currentRecordMoment.stone }}</div>
            </div>
          </div>
          <div class="flex items-center gap-2 text-sm text-gray-300">
            <span class="px-2 py-0.5 bg-green-500/20 text-green-400 rounded text-xs">
              {{ currentRecordMoment.action }}
            </span>
            <span
              class="px-2 py-0.5 rounded text-xs"
              :class="{
                'bg-green-500/20 text-green-400': currentRecordMoment.eventType === 'good',
                'bg-red-500/20 text-red-400': currentRecordMoment.eventType === 'bad',
                'bg-gray-500/20 text-gray-400': currentRecordMoment.eventType === 'neutral'
              }"
            >
              {{ currentRecordMoment.eventText }}
            </span>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="space-y-6">
          <StatusPanel
            :health="state.health"
            :hunger="state.hunger"
            :thirst="state.thirst"
            :wood="state.wood"
            :stone="state.stone"
          />
        </div>

        <div>
          <ActionButtons
            :can-gather-wood="canPerformAction('gatherWood')"
            :can-gather-stone="canPerformAction('gatherStone')"
            :can-hunt="canPerformAction('hunt')"
            :can-drink="canPerformAction('drink')"
            :disabled="state.isGameOver"
            @gather-wood="gatherWood"
            @gather-stone="gatherStone"
            @hunt="hunt"
            @drink="drink"
          />
        </div>

        <div>
          <EventLog :logs="state.logs" />
        </div>
      </div>

      <footer class="mt-8 text-center text-gray-500 text-sm">
        <p>💡 提示：生命值归零或饥饿/口渴值满格则游戏结束</p>
      </footer>
    </div>

    <GameOverModal
      :show="state.isGameOver"
      :record-summary="getRecordSummary()"
      @restart="restart"
    />
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, -20px) scale(0.9);
}
</style>
