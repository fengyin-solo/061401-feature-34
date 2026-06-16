<script setup lang="ts">
import type { RecordSummary, RecordMoment } from '@/types/game'

interface Props {
  show: boolean
  recordSummary: RecordSummary
}

const props = defineProps<Props>()

const emit = defineEmits<{
  restart: []
}>()

function getEventTypeClass(type: string): string {
  switch (type) {
    case 'good':
      return 'bg-green-500/20 text-green-400 border-green-500/30'
    case 'bad':
      return 'bg-red-500/20 text-red-400 border-red-500/30'
    default:
      return 'bg-gray-500/20 text-gray-400 border-gray-500/30'
  }
}

function getEventTypeIcon(type: string): string {
  switch (type) {
    case 'good':
      return '✨'
    case 'bad':
      return '⚠️'
    default:
      return '📌'
  }
}

function getResourceLabel(key: string): string {
  const labels: Record<string, string> = {
    health: '生命',
    hunger: '饥饿',
    thirst: '口渴',
    wood: '木材',
    stone: '石头',
  }
  return labels[key] || key
}

function getResourceColor(key: string): string {
  const colors: Record<string, string> = {
    health: 'text-red-400',
    hunger: 'text-orange-400',
    thirst: 'text-blue-400',
    wood: 'text-amber-400',
    stone: 'text-gray-300',
  }
  return colors[key] || 'text-white'
}

const resourceKeys = ['health', 'hunger', 'thirst', 'wood', 'stone'] as const
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="show"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div class="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>
        <div
          class="relative bg-game-card rounded-3xl max-w-lg w-full border shadow-2xl animate-slide-up overflow-hidden"
          :class="recordSummary.isNewRecord ? 'border-yellow-500/50' : 'border-game-border'"
        >
          <div
            v-if="recordSummary.isNewRecord"
            class="absolute inset-0 pointer-events-none"
          >
            <div class="absolute top-0 left-1/4 w-32 h-32 bg-yellow-500/10 rounded-full blur-3xl"></div>
            <div class="absolute bottom-0 right-1/4 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl"></div>
          </div>

          <div class="relative p-8">
            <div class="text-center mb-6">
              <div
                class="text-6xl mb-4"
                :class="{ 'animate-bounce-slow': recordSummary.isNewRecord }"
              >
                {{ recordSummary.isNewRecord ? '🏆' : '💀' }}
              </div>
              <h2
                class="text-3xl font-bold mb-2"
                :class="recordSummary.isNewRecord ? 'text-yellow-400' : 'text-white'"
              >
                {{ recordSummary.isNewRecord ? '新纪录诞生！' : '游戏结束' }}
              </h2>
              <p class="text-gray-400">
                {{ recordSummary.isNewRecord ? '你在荒野中创造了新的生存传奇！' : '你没能在荒野中生存下来...' }}
              </p>
            </div>

            <div
              class="rounded-2xl p-5 mb-6 space-y-3"
              :class="recordSummary.isNewRecord ? 'bg-gradient-to-br from-yellow-500/10 to-amber-500/10 border border-yellow-500/30' : 'bg-gray-800/50'"
            >
              <div class="flex justify-between items-center">
                <span class="text-gray-400">生存回合</span>
                <span
                  class="text-3xl font-bold tabular-nums"
                  :class="recordSummary.isNewRecord ? 'text-yellow-400' : 'text-white'"
                >
                  {{ recordSummary.finalTurn }}
                </span>
              </div>
              <div class="border-t" :class="recordSummary.isNewRecord ? 'border-yellow-500/20' : 'border-gray-700'"></div>
              <div class="flex justify-between items-center">
                <span class="text-gray-400">最高纪录</span>
                <div class="text-right">
                  <span class="text-xl font-bold text-yellow-400">
                    {{ recordSummary.isNewRecord ? recordSummary.finalTurn : recordSummary.previousHigh }}
                  </span>
                  <span v-if="recordSummary.isNewRecord" class="text-sm text-yellow-400 ml-2">
                    🎉 新纪录！
                  </span>
                </div>
              </div>
              <div v-if="recordSummary.isNewRecord && recordSummary.previousHigh > 0" class="text-sm text-yellow-500/70">
                比之前的纪录 {{ recordSummary.previousHigh }} 回合多 {{ recordSummary.finalTurn - recordSummary.previousHigh }} 回合
              </div>
            </div>

            <div v-if="recordSummary.isNewRecord && recordSummary.recordMoment" class="mb-6">
              <h3 class="text-lg font-bold text-white mb-3 flex items-center gap-2">
                <span>📸</span> 纪录时刻
              </h3>
              <div class="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
                <div class="flex items-center gap-2 mb-3">
                  <span class="px-2 py-1 bg-green-500/20 text-green-400 rounded-lg text-sm font-medium">
                    {{ recordSummary.recordMoment.action }}
                  </span>
                  <span
                    class="px-2 py-1 rounded-lg text-sm border"
                    :class="getEventTypeClass(recordSummary.recordMoment.eventType)"
                  >
                    {{ getEventTypeIcon(recordSummary.recordMoment.eventType) }} {{ recordSummary.recordMoment.eventText }}
                  </span>
                </div>
                <div class="grid grid-cols-5 gap-2">
                  <div
                    v-for="key in resourceKeys"
                    :key="key"
                    class="bg-black/30 rounded-lg p-2 text-center"
                  >
                    <div class="text-xs text-gray-500">{{ getResourceLabel(key) }}</div>
                    <div class="text-lg font-bold tabular-nums" :class="getResourceColor(key)">
                      {{ (recordSummary.recordMoment as RecordMoment)[key] }}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="recordSummary.keyMoments && recordSummary.keyMoments.length > 0" class="mb-6">
              <h3 class="text-lg font-bold text-white mb-3 flex items-center gap-2">
                <span>🎯</span> 关键里程碑
              </h3>
              <div class="space-y-2 max-h-48 overflow-y-auto">
                <div
                  v-for="(moment, index) in recordSummary.keyMoments"
                  :key="index"
                  class="bg-gray-800/30 rounded-lg p-3 border border-gray-700/50"
                >
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-sm font-bold text-yellow-400">
                      {{ moment.milestone }}
                    </span>
                    <span class="text-xs text-gray-500">
                      第 {{ moment.turn }} 回合
                    </span>
                  </div>
                  <div class="flex items-center gap-2 text-xs text-gray-400">
                    <span class="px-1.5 py-0.5 bg-green-500/20 text-green-400 rounded">
                      {{ moment.action }}
                    </span>
                    <span
                      class="px-1.5 py-0.5 rounded border"
                      :class="getEventTypeClass(moment.eventType)"
                    >
                      {{ moment.eventText }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <button
              @click="emit('restart')"
              class="w-full py-4 px-6 text-white font-bold text-lg rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-lg"
              :class="recordSummary.isNewRecord
                ? 'bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-gray-900 shadow-yellow-500/25'
                : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 shadow-green-500/25'"
            >
              {{ recordSummary.isNewRecord ? '🏆 再来一局' : '🔄 重新开始' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .relative,
.modal-leave-to .relative {
  transform: scale(0.9);
}

.animate-bounce-slow {
  animation: bounce-slow 2s ease-in-out infinite;
}

@keyframes bounce-slow {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
}

.animate-slide-up {
  animation: slide-up 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
</style>
