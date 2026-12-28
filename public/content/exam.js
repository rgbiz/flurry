// Settings for the subject being studied. To study something else, start here: docs/new-subject.md.
globalThis.AREAS = [];
globalThis.area = a => AREAS.push(a); // each area file in content/ adds one area

globalThis.EXAM = {
  // Short name, used in the invite message.
  name: 'SnowPro',
  // Where practice-test scores come from, shown on the Progress tab.
  practiceSource: 'Udemy',
  // Shown when every unit is done and readiness is at the goal.
  summitAdvice: 'Book the exam.',
  // Readiness goal in tenths of a percent (800 = 80%). The real exam passes at 750 of 1000.
  readinessGoal: 800,
  // Questions a day that keep the streak. Earlier days keep the goal they had then.
  dailyGoal: day => {
    if (day >= '2026-12-27') return 30;
    if (day >= '2026-12-24') return 60;
    const weekday = new Date(day + 'T12:00').getDay();
    return weekday === 0 || weekday === 6 ? 15 : 30;
  },
  // Days off never break the streak.
  daysOff: ['2026-12-25', '2027-01-01'],
  // One name per unit on the mountain. The number of names is the number of units.
  units: [
    'Base Camp',
    'Snowball Start',
    'Penguin Pass',
    'Frosty Footing',
    'Icicle Alley',
    'Marmot Meadow',
    'Powder Run',
    'Yeti Tracks',
    'Slush Rush',
    'Lookout Ledge',
    'Cocoa Corner',
    'Glacier Gulch',
    'Snowshoe Shuffle',
    'Fox Trot Flats',
    'Halfway Hut',
    'Blizzard Bend',
    'Mitten Ridge',
    'Polar Plunge',
    'Sled Dog Dash',
    'Eagle Eye Point',
    'Crevasse Hop',
    'Aurora Arch',
    'Toasty Toes Trail',
    'Avalanche Avenue',
    'Husky Heights',
    'Narwhal Narrows',
    'Whiteout Wall',
    'Snow Leopard Spur',
    'The Final Face',
    'Summit Push',
  ],
};
