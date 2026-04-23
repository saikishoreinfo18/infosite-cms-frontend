type Theme = {
  primary?: string | null
  navbarBackground?: string | null
  navbarLink?: string | null
  pageBackground?: string | null
  bodyText?: string | null
}

type Props = {
  theme?: Theme | null
  customCss?: string | null
}

/** Injects `:root` variables from Site Settings (admin-managed colors). */
export function SiteThemeStyle({ theme, customCss }: Props) {
  const t = theme || {}
  const css = `
:root {
  --site-primary: ${t.primary || '#0d6efd'};
  --site-navbar-bg: ${t.navbarBackground || '#05070d'};
  --site-navbar-link: ${t.navbarLink || '#ffffff'};
  --site-page-bg: ${t.pageBackground || '#05070d'};
  --site-body-text: ${t.bodyText || '#e2e8f0'};
}
html { background: var(--site-page-bg); }
body { color: var(--site-body-text); }
${customCss || ''}
`
  return <style dangerouslySetInnerHTML={{ __html: css }} />
}
