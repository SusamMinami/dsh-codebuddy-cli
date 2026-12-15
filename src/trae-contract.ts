/** Token-free contract shared by the host and the existing plugin card. */
export const TRAE_CONTROL_PATH = '/codebuddy-cli/trae'
export interface TraePreferences {
  enabled: boolean
  autoCheckIn: boolean
  enabledModels: string[] | null
}
export interface TraeControlStatus extends TraePreferences {
  account: 'signed-in' | 'signed-out' | 'error'
  models: { id: string; name: string }[]
  checkIn: string
  day: string
  message?: string
}
