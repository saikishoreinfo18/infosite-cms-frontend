import * as migration_20260607_132847_initial from './20260607_132847_initial';

export const migrations = [
  {
    up: migration_20260607_132847_initial.up,
    down: migration_20260607_132847_initial.down,
    name: '20260607_132847_initial'
  },
];
