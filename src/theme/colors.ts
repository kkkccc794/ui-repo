export const palette = {
  sage: '#6B8F71',
  sageLight: '#8FAF94',
  sageDark: '#4A6B50',
  rice: '#F7F1E8',
  riceWarm: '#FAF6EF',
  lotus: '#E8A8B8',
  lotusSoft: '#F5D4DE',
  lotusDeep: '#D4899C',
  terracotta: '#C4704B',
  terracottaLight: '#D9926F',
  gold: '#D4A574',
  goldSoft: '#E8C892',
  charcoal: '#2A2826',
  charcoalSoft: '#4A4744',
} as const

export type TimeOfDay = 'sunrise' | 'daylight' | 'sunset' | 'moonlit'

export interface AtmosphereTheme {
  id: TimeOfDay
  label: string
  greeting: string
  gradient: string
  accentGlow: string
  particleColor: string
  sakhiGlow: string
  skyHint: string
}

export const atmosphereThemes: Record<TimeOfDay, AtmosphereTheme> = {
  sunrise: {
    id: 'sunrise',
    label: 'Sunrise',
    greeting: 'A soft morning light is with you',
    gradient:
      'linear-gradient(165deg, #FFF5E6 0%, #F7F1E8 35%, #F5D4DE 70%, #E8C892 100%)',
    accentGlow: 'rgba(212, 165, 116, 0.35)',
    particleColor: '#E8C892',
    sakhiGlow: '#F5D4DE',
    skyHint: '#FFE8C8',
  },
  daylight: {
    id: 'daylight',
    label: 'Daylight',
    greeting: 'The garden is open and calm',
    gradient:
      'linear-gradient(165deg, #FAF6EF 0%, #F7F1E8 40%, #E8F0EA 80%, #8FAF94 100%)',
    accentGlow: 'rgba(107, 143, 113, 0.3)',
    particleColor: '#8FAF94',
    sakhiGlow: '#E8A8B8',
    skyHint: '#E8F0EA',
  },
  sunset: {
    id: 'sunset',
    label: 'Sunset',
    greeting: 'Evening settles like warm terracotta',
    gradient:
      'linear-gradient(165deg, #FAF0E8 0%, #F5D4DE 30%, #E8A8B8 60%, #C4704B 100%)',
    accentGlow: 'rgba(196, 112, 75, 0.35)',
    particleColor: '#D9926F',
    sakhiGlow: '#E8C892',
    skyHint: '#F5D4DE',
  },
  moonlit: {
    id: 'moonlit',
    label: 'Moonlit',
    greeting: 'Quiet night — Sakhi keeps a soft glow',
    gradient:
      'linear-gradient(165deg, #2A2826 0%, #3D4540 40%, #4A6B50 70%, #6B8F71 100%)',
    accentGlow: 'rgba(232, 168, 184, 0.25)',
    particleColor: '#E8A8B8',
    sakhiGlow: '#F5D4DE',
    skyHint: '#3D4540',
  },
}

export function getTimeOfDay(date = new Date()): TimeOfDay {
  const hour = date.getHours()
  if (hour >= 5 && hour < 8) return 'sunrise'
  if (hour >= 8 && hour < 17) return 'daylight'
  if (hour >= 17 && hour < 20) return 'sunset'
  return 'moonlit'
}
