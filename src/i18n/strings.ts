/** Localization table. Add locales by mirroring the `en` shape; the UI reads via t(). */

export const STRINGS = {
  en: {
    'app.title': 'Pizza Empire Tycoon',
    'nav.shop': 'Shop',
    'nav.menu': 'Menu',
    'nav.staff': 'Staff',
    'nav.upgrades': 'Upgrades',
    'nav.market': 'Market',
    'nav.more': 'More',
    'hud.day': 'Day {day}',
    'hud.level': 'Lv.{level}',
    'panel.menu.title': 'Menu & Recipes',
    'panel.staff.title': 'Staff',
    'panel.staff.applicants': 'Applicants',
    'panel.upgrades.title': 'Upgrades',
    'panel.market.title': 'Market & Pantry',
    'panel.quests.title': 'Quests',
    'panel.reviews.title': 'Reviews',
    'panel.empire.title': 'Empire',
    'panel.settings.title': 'Settings',
    'action.hire': 'Hire',
    'action.train': 'Train',
    'action.fire': 'Let go',
    'action.buy': 'Buy',
    'action.restock': 'Restock',
    'action.claim': 'Claim',
    'action.open': 'Open',
    'action.serve': 'Serve',
    'action.seat': 'Seat',
    'action.clean': 'Clean',
    'offline.title': 'Welcome back!',
    'offline.body': 'Your team earned money while you were away.',
    'settings.sound': 'Sound Effects',
    'settings.motion': 'Reduced Motion',
    'settings.largeTap': 'Large Tap Targets',
    'settings.reset': 'Reset Game',
  },
} as const;

export type Locale = keyof typeof STRINGS;
export type StringKey = keyof (typeof STRINGS)['en'];
