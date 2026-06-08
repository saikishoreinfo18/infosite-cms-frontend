import * as migration_20260607_132847_initial from './20260607_132847_initial';
import * as migration_20260608_add_blog_editor_role from './20260608_add_blog_editor_role';

export const migrations = [
  {
    up: migration_20260607_132847_initial.up,
    down: migration_20260607_132847_initial.down,
    name: '20260607_132847_initial'
  },
  {
    up: migration_20260608_add_blog_editor_role.up,
    down: migration_20260608_add_blog_editor_role.down,
    name: '20260608_add_blog_editor_role'
  },
];
