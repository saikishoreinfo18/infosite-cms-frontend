import type { GlobalConfig } from 'payload'

import { homeTabsField } from './homeTabsFields'

export const HomePageGlobal: GlobalConfig = {
  slug: 'homePage',
  label: 'Home Page (marketing)',
  admin: {
    description:
      'Homepage is primarily managed from Sections. Legacy homepage content is split into separate HTML section blocks there instead of one giant HTML blob. Scripts: public/legacy/js.',
  },
  fields: [homeTabsField],
}
