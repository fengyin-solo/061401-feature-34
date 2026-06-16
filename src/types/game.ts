export interface GameState {
  health: number
  hunger: number
  thirst: number
  wood: number
  stone: number
  turn: number
  isGameOver: boolean
  logs: LogEntry[]
}

export interface LogEntry {
  id: number
  text: string
  type: 'action' | 'event' | 'system' | 'good' | 'bad'
  turn: number
}

export interface RandomEvent {
  id: string
  text: string
  type: 'good' | 'bad' | 'neutral'
  effects: {
    health?: number
    hunger?: number
    thirst?: number
    wood?: number
    stone?: number
  }
}

export type ActionType = 'gatherWood' | 'gatherStone' | 'hunt' | 'drink'

export interface ActionEffect {
  health?: number
  hunger?: number
  thirst?: number
  wood?: number
  stone?: number
}

export interface RecordMoment {
  turn: number
  health: number
  hunger: number
  thirst: number
  wood: number
  stone: number
  action: string
  eventText: string
  eventType: 'good' | 'bad' | 'neutral'
  milestone?: string
}

export interface RecordSummary {
  isNewRecord: boolean
  finalTurn: number
  previousHigh: number
  recordMoment: RecordMoment | null
  keyMoments: RecordMoment[]
}
