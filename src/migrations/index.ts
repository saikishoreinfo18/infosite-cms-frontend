import * as migration_20260607_132847_initial from './20260607_132847_initial';
import * as migration_20260608_add_blog_editor_role from './20260608_add_blog_editor_role';
import * as migration_20260627_093642_qa_fixes_june2026 from './20260627_093642_qa_fixes_june2026';
import * as migration_20260629_080536_qa_schema_june2026_phase2 from './20260629_080536_qa_schema_june2026_phase2';
import * as migration_20260701_165100_layout_blocks_june2026 from './20260701_165100_layout_blocks_june2026';
import * as migration_20260715_083758_add_home_page_seo from './20260715_083758_add_home_page_seo';

export const migrations = [
  {
    up: migration_20260607_132847_initial.up,
    down: migration_20260607_132847_initial.down,
    name: '20260607_132847_initial',
  },
  {
    up: migration_20260608_add_blog_editor_role.up,
    down: migration_20260608_add_blog_editor_role.down,
    name: '20260608_add_blog_editor_role',
  },
  {
    up: migration_20260627_093642_qa_fixes_june2026.up,
    down: migration_20260627_093642_qa_fixes_june2026.down,
    name: '20260627_093642_qa_fixes_june2026',
  },
  {
    up: migration_20260629_080536_qa_schema_june2026_phase2.up,
    down: migration_20260629_080536_qa_schema_june2026_phase2.down,
    name: '20260629_080536_qa_schema_june2026_phase2',
  },
  {
    up: migration_20260701_165100_layout_blocks_june2026.up,
    down: migration_20260701_165100_layout_blocks_june2026.down,
    name: '20260701_165100_layout_blocks_june2026'
  },
  {
    up: migration_20260715_083758_add_home_page_seo.up,
    down: migration_20260715_083758_add_home_page_seo.down,
    name: '20260715_083758_add_home_page_seo'
  },
];
