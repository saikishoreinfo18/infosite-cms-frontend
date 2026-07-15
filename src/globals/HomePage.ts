import type { GlobalConfig } from 'payload'

import { staffGlobalAccess, hiddenFromBlogEditor } from '@/access/roles'

import { revalidateHomeGlobalHook } from '@/hooks/revalidateFrontend'
import { assignHomeCanonicalUrl } from '@/hooks/assignCanonicalUrl'

import { homeTabsField } from './homeTabsFields'

export const HomePageGlobal: GlobalConfig = {
  slug: 'homePage',
  label: 'Home Page (marketing)',
  access: staffGlobalAccess,
  admin: {
    hidden: hiddenFromBlogEditor,
    description:
      'Homepage is primarily managed from Sections. Legacy homepage content is split into separate HTML section blocks there instead of one giant HTML blob. Scripts: public/legacy/js.',
  },
  hooks: {
    beforeChange: [assignHomeCanonicalUrl],
    afterChange: [revalidateHomeGlobalHook],
  },
  fields: [homeTabsField],
}
