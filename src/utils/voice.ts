export function speak(text: string, enabled: boolean): void {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.98
    utterance.pitch = 1.0
    utterance.volume = 0.9
    window.speechSynthesis.speak(utterance)
  } catch {
    // Gracefully ignore speech errors in headless or restricted contexts
  }
}

export interface ParsedVoiceCommand {
  action:
    | 'GOTO_FLOOR'
    | 'DOOR_OPEN'
    | 'DOOR_CLOSE'
    | 'EMERGENCY'
    | 'NAV_LIFT'
    | 'NAV_PARKING'
    | 'NAV_HOME'
    | 'RETRIEVE_CAR'
    | 'PARK_CAR'
    | 'STOP_PARKING'
    | 'WHEELCHAIR'
    | 'SENIOR'
    | 'BRAILLE'
    | 'UNKNOWN'
  floor?: number
  plate?: string
  summary: string
}

export function parseVoiceCommand(raw: string): ParsedVoiceCommand {
  const text = raw.toLowerCase().trim()

  if (/emergency|help|sos|alarm/.test(text)) {
    return { action: 'EMERGENCY', summary: 'Activating emergency assistance' }
  }
  if (/stop parking|emergency stop|halt/.test(text)) {
    return { action: 'STOP_PARKING', summary: 'Halting stack parking mechanism' }
  }
  if (/open door|door open|open lift/.test(text)) {
    return { action: 'DOOR_OPEN', summary: 'Opening elevator doors' }
  }
  if (/close door|door close|close lift/.test(text)) {
    return { action: 'DOOR_CLOSE', summary: 'Closing elevator doors' }
  }
  if (/wheelchair|ramp|access/.test(text)) {
    return { action: 'WHEELCHAIR', summary: 'Toggling wheelchair accessibility mode' }
  }
  if (/senior|elderly|large button|big button/.test(text)) {
    return { action: 'SENIOR', summary: 'Toggling large button senior mode' }
  }
  if (/braille|tactile/.test(text)) {
    return { action: 'BRAILLE', summary: 'Toggling Braille tactile indicators' }
  }
  if (/home|dashboard|overview/.test(text)) {
    return { action: 'NAV_HOME', summary: 'Returning to Smart Mobility Home' }
  }
  if (/retrieve|bring car|fetch car|get car|exit car|summon/.test(text)) {
    const plateMatch = text.match(/[a-z]{2}\s*\d{1,2}\s*[a-z]{1,2}\s*\d{3,4}/i)
    return {
      action: 'RETRIEVE_CAR',
      plate: plateMatch ? plateMatch[0].toUpperCase().replace(/\s+/g, '-') : undefined,
      summary: 'Initiating automated vehicle retrieval',
    }
  }
  if (/park car|store car|entry/.test(text)) {
    return { action: 'PARK_CAR', summary: 'Initiating automated vehicle parking' }
  }
  if (/parking|garage|stack|car/.test(text)) {
    return { action: 'NAV_PARKING', summary: 'Opening Automated Stack Parking' }
  }
  if (/basement 2|b2/.test(text)) {
    return { action: 'GOTO_FLOOR', floor: -2, summary: 'Dispatching lift to Basement 2' }
  }
  if (/basement|b1/.test(text)) {
    return { action: 'GOTO_FLOOR', floor: -1, summary: 'Dispatching lift to Basement 1' }
  }
  if (/ground|lobby|floor 0/.test(text)) {
    return { action: 'GOTO_FLOOR', floor: 0, summary: 'Dispatching lift to Ground Lobby' }
  }
  if (/rooftop|terrace|top/.test(text)) {
    return { action: 'GOTO_FLOOR', floor: 20, summary: 'Dispatching lift to Sky Terrace Floor 20' }
  }
  const numMatch = text.match(/(?:floor|level|go to|take me to)\s*(\d{1,2})/) || text.match(/\b(\d{1,2})\b/)
  if (numMatch) {
    const f = parseInt(numMatch[1], 10)
    if (f >= 0 && f <= 20) {
      return { action: 'GOTO_FLOOR', floor: f, summary: `Dispatching lift to Floor ${f}` }
    }
  }
  if (/lift|elevator/.test(text)) {
    return { action: 'NAV_LIFT', summary: 'Opening Smart Lift Operation' }
  }

  return { action: 'UNKNOWN', summary: `Did not recognize: "${raw}"` }
}
