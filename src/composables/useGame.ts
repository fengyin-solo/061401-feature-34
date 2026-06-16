import { ref, computed } from 'vue'
import type { GameState, LogEntry, RandomEvent, ActionType, ActionEffect, RecordMoment, RecordSummary } from '@/types/game'
import { randomEvents } from '@/data/events'

const STORAGE_KEY_HIGH_SCORE = 'survival_game_high_score'
const STORAGE_KEY_HIGH_RECORD = 'survival_game_high_record'
const MAX_STAT = 100
const MILESTONE_INTERVAL = 10

const actionEffects: Record<ActionType, ActionEffect> = {
  gatherWood: {
    health: -5, hunger: 5, thirst: 3, wood: 10, stone: 0 },
  gatherStone: {
    health: -8, hunger: 6, thirst: 4, wood: 0, stone: 8 },
  hunt: {
    health: 15, hunger: -20, thirst: 5, wood: -5, stone: 0 },
  drink: {
    health: 0, hunger: 2, thirst: -25, wood: -3, stone: 0 },
}

const actionNames: Record<ActionType, string> = {
  gatherWood: '采集木头',
  gatherStone: '采集石头',
  hunt: '打猎',
  drink: '喝水',
}

export function useGame() {
  const state = ref<GameState>({
    health: 80,
    hunger: 30,
    thirst: 30,
    wood: 10,
    stone: 5,
    turn: 0,
    isGameOver: false,
    logs: [],
  })

  const highScore = ref<number>(0)
  const previousHighScore = ref<number>(0)
  const highRecordMoment = ref<RecordMoment | null>(null)
  const currentRecordMoment = ref<RecordMoment | null>(null)
  const keyMoments = ref<RecordMoment[]>([])
  const isNewRecordSession = ref<boolean>(false)
  const showNewRecordToast = ref<boolean>(false)
  let logIdCounter = 0
  let lastMilestone = 0

  const canAct = computed(() => !state.value.isGameOver)

  function loadHighScore() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_HIGH_SCORE)
      if (saved) {
        highScore.value = parseInt(saved, 10) || 0
        previousHighScore.value = highScore.value
      }
      const savedRecord = localStorage.getItem(STORAGE_KEY_HIGH_RECORD)
      if (savedRecord) {
        highRecordMoment.value = JSON.parse(savedRecord)
      }
    } catch (e) {
      highScore.value = 0
      previousHighScore.value = 0
      highRecordMoment.value = null
    }
  }

  function saveHighScore() {
    if (state.value.turn > highScore.value) {
      highScore.value = state.value.turn
      try {
        localStorage.setItem(STORAGE_KEY_HIGH_SCORE, String(highScore.value))
        if (currentRecordMoment.value) {
          highRecordMoment.value = { ...currentRecordMoment.value }
          localStorage.setItem(STORAGE_KEY_HIGH_RECORD, JSON.stringify(highRecordMoment.value))
        }
      } catch (e) {
        // ignore
      }
    }
  }

  function createRecordMoment(action: string, event: RandomEvent, milestone?: string): RecordMoment {
    return {
      turn: state.value.turn,
      health: state.value.health,
      hunger: state.value.hunger,
      thirst: state.value.thirst,
      wood: state.value.wood,
      stone: state.value.stone,
      action,
      eventText: event.text,
      eventType: event.type,
      milestone,
    }
  }

  function checkMilestone(turn: number): string | null {
    const milestone = Math.floor(turn / MILESTONE_INTERVAL) * MILESTONE_INTERVAL
    if (milestone > lastMilestone && milestone > 0) {
      lastMilestone = milestone
      return `第 ${milestone} 回合里程碑`
    }
    return null
  }

  function addLog(text: string, type: LogEntry['type'] = 'action') {
    state.value.logs.unshift({
      id: ++logIdCounter,
      text,
      type,
      turn: state.value.turn,
    })
    if (state.value.logs.length > 50) {
      state.value.logs.pop()
    }
  }

  function clampStat(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value))
  }

  function applyEffects(effects: ActionEffect) {
    if (effects.health !== undefined) {
      state.value.health = clampStat(state.value.health + effects.health, 0, MAX_STAT)
    }
    if (effects.hunger !== undefined) {
      state.value.hunger = clampStat(state.value.hunger + effects.hunger, 0, MAX_STAT)
    }
    if (effects.thirst !== undefined) {
      state.value.thirst = clampStat(state.value.thirst + effects.thirst, 0, MAX_STAT)
    }
    if (effects.wood !== undefined) {
      state.value.wood = Math.max(0, state.value.wood + effects.wood)
    }
    if (effects.stone !== undefined) {
      state.value.stone = Math.max(0, state.value.stone + effects.stone)
    }
  }

  function getRandomEvent(): RandomEvent {
    const index = Math.floor(Math.random() * randomEvents.length)
    return randomEvents[index]
  }

  function checkGameOver() {
    if (state.value.health <= 0 || state.value.hunger >= MAX_STAT || state.value.thirst >= MAX_STAT) {
      state.value.isGameOver = true
      saveHighScore()
      addLog('你没能在荒野中生存下来...', 'system')
    }
  }

  function canPerformAction(action: ActionType): boolean {
    if (state.value.isGameOver) return false
    const effects = actionEffects[action]
    if (effects.wood !== undefined && state.value.wood + effects.wood < 0) {
      return false
    }
    if (effects.stone !== undefined && state.value.stone + effects.stone < 0) {
      return false
    }
    return true
  }

  function performAction(action: ActionType) {
    if (!canPerformAction(action)) return

    const effects = actionEffects[action]
    applyEffects(effects)
    state.value.turn++

    addLog(`第 ${state.value.turn} 回合：${actionNames[action]}`, 'action')

    const event = getRandomEvent()
    applyEffects(event.effects)

    const eventLogType = event.type === 'good' ? 'good' : event.type === 'bad' ? 'bad' : 'event'
    addLog(event.text, eventLogType)

    const milestone = checkMilestone(state.value.turn)
    const moment = createRecordMoment(actionNames[action], event, milestone || undefined)

    if (milestone) {
      keyMoments.value.push(moment)
    }

    if (state.value.turn > highScore.value && !isNewRecordSession.value) {
      currentRecordMoment.value = moment
      isNewRecordSession.value = true
      showNewRecordToast.value = true
      saveHighScore()
      setTimeout(() => {
        showNewRecordToast.value = false
      }, 3000)
      addLog('🎉 打破了最高纪录！', 'good')
    }

    checkGameOver()
  }

  function gatherWood() {
    performAction('gatherWood')
  }

  function gatherStone() {
    performAction('gatherStone')
  }

  function hunt() {
    performAction('hunt')
  }

  function drink() {
    performAction('drink')
  }

  function restart() {
    previousHighScore.value = highScore.value
    state.value = {
      health: 80,
      hunger: 30,
      thirst: 30,
      wood: 10,
      stone: 5,
      turn: 0,
      isGameOver: false,
      logs: [],
    }
    logIdCounter = 0
    lastMilestone = 0
    currentRecordMoment.value = null
    keyMoments.value = []
    isNewRecordSession.value = false
    showNewRecordToast.value = false
    addLog('你醒来发现自己身处荒野中，需要想办法生存下去...', 'system')
  }

  function getRecordSummary(): RecordSummary {
    return {
      isNewRecord: isNewRecordSession.value,
      finalTurn: state.value.turn,
      previousHigh: previousHighScore.value,
      recordMoment: currentRecordMoment.value,
      keyMoments: [...keyMoments.value],
    }
  }

  loadHighScore()
  addLog('你醒来发现自己身处荒野中，需要想办法生存下去...', 'system')

  return {
    state,
    highScore,
    previousHighScore,
    highRecordMoment,
    currentRecordMoment,
    keyMoments,
    isNewRecordSession,
    showNewRecordToast,
    canAct,
    canPerformAction,
    gatherWood,
    gatherStone,
    hunt,
    drink,
    restart,
    getRecordSummary,
  }
}
