export interface Alarm {
  id: string;
  time: string; // HH:mm format (24h)
  label: string;
  days: number[]; // 0 = Sunday, 1 = Monday, etc.
  isEnabled: boolean;
  soundId: string;
  requiresMath: boolean; // "Class Mode" - must solve math to stop
  isOneTime?: boolean; // For snooze alarms
}

export interface Sound {
  id: string;
  name: string;
  url: string; // Blob URL or path
  isCustom: boolean;
}

export interface MorningBriefingData {
  greeting: string;
  focusTip: string;
  quote: string;
  weather: {
    temp: string;
    condition: string;
    tip: string;
  };
}

export const DEFAULT_SOUNDS: Sound[] = [
  { id: 'classic-beep', name: 'Classic Beep', url: 'https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg', isCustom: false },
  { id: 'gentle-bell', name: 'Gentle Bell', url: 'https://actions.google.com/sounds/v1/alarms/mechanical_clock_ring.ogg', isCustom: false },
  { id: 'rooster', name: 'Rooster', url: 'https://actions.google.com/sounds/v1/animals/rooster.ogg', isCustom: false },
  { id: 'emergency', name: 'Emergency Siren', url: 'https://actions.google.com/sounds/v1/alarms/bugle_tune.ogg', isCustom: false },
  { id: 'heavy-metal', name: 'Heavy Metal', url: 'https://actions.google.com/sounds/v1/instruments/electric_guitar_strum.ogg', isCustom: false },
  { id: 'scifi-alert', name: 'Sci-Fi Alert', url: 'https://actions.google.com/sounds/v1/science_fiction/scifi_alarm.ogg', isCustom: false },
  { id: 'cartoon-boing', name: 'Cartoon Boing', url: 'https://actions.google.com/sounds/v1/cartoon/cartoon_boing.ogg', isCustom: false },
  { id: 'phone-ring', name: 'Phone Ring', url: 'https://actions.google.com/sounds/v1/alarms/phone_alerts_and_rings.ogg', isCustom: false },
  { id: 'ship-bell', name: 'Ship Bell', url: 'https://actions.google.com/sounds/v1/transportation/ship_bell.ogg', isCustom: false },
  { id: 'train-whistle', name: 'Train Whistle', url: 'https://actions.google.com/sounds/v1/transportation/train_whistle.ogg', isCustom: false },
  { id: 'car-horn', name: 'Car Horn', url: 'https://actions.google.com/sounds/v1/transportation/car_horn.ogg', isCustom: false },
  { id: 'alarm-clock', name: 'Loud Clock', url: 'https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg', isCustom: false },
  { id: 'foghorn', name: 'Foghorn', url: 'https://actions.google.com/sounds/v1/transportation/ship_foghorn.ogg', isCustom: false },
  { id: 'glass-break', name: 'Glass Break', url: 'https://actions.google.com/sounds/v1/impacts/glass_breaking.ogg', isCustom: false },
  { id: 'jungle-bird', name: 'Jungle Bird', url: 'https://actions.google.com/sounds/v1/animals/parrot_squawk.ogg', isCustom: false },
  { id: 'laser', name: 'Laser Beam', url: 'https://actions.google.com/sounds/v1/science_fiction/laser_gun_shot.ogg', isCustom: false },
  { id: 'magic-chime', name: 'Magic Chime', url: 'https://actions.google.com/sounds/v1/cartoon/concussive_hit_guitar_boing.ogg', isCustom: false },
  { id: 'retro-game', name: 'Retro Game', url: 'https://actions.google.com/sounds/v1/cartoon/cartoon_cowbell.ogg', isCustom: false },
  { id: 'trumpet', name: 'Trumpet', url: 'https://actions.google.com/sounds/v1/music/trumpet_fanfare.ogg', isCustom: false },
  { id: 'wind-chimes', name: 'Wind Chimes', url: 'https://actions.google.com/sounds/v1/foley/wind_chimes.ogg', isCustom: false },
];