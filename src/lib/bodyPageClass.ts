/** Legacy `body.*` classes — shared by the boot script and client navigations. */
const PATH_CLASS: Record<string, string> = {
  '/': 'page-index-v5',
  '/services': 'page-services-v5',
  '/capabilities': 'page-services-v5',
  '/blogs': 'insights-page',
  '/case-studies': 'insights-page',
  '/whitepapers': 'insights-page',
  '/about-us': 'page-about-v5',
  '/careers': 'page-careers-v5',
  '/databricks': 'page-databricks',
  '/ip-clair-ai': 'page-ip-clair',
  '/ip-accelerators': 'page-ip-accelerators',
}

export function bodyClassForPath(pathname: string): string {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (PATH_CLASS[path]) return PATH_CLASS[path]
  if (path.startsWith('/services/')) return 'page-servicedel-v5'
  if (path.startsWith('/capability/')) return 'page-servicedel-v5'
  if (path.startsWith('/capabilities')) return 'page-services-v5'
  if (path.startsWith('/technology/')) return 'page-servicedel-v5'
  if (path.startsWith('/aws/services/')) return 'page-servicedel-v5'
  if (path.startsWith('/aws/sdp/')) return 'page-servicedel-v5'
  if (path.startsWith('/us/detroit/')) return 'page-servicedel-v5'
  if (path.startsWith('/blogs') || path.startsWith('/case-studies') || path.startsWith('/whitepapers')) {
    return 'insights-page'
  }
  if (path.startsWith('/services')) return 'page-services-v5'
  return ''
}

/** Runs synchronously at the top of <body> so legacy CSS applies before first paint. */
export function buildSiteBootScript(): string {
  // Failsafe: if React SitePageLoader never hydrates, clear site-page-loading so main is not stuck at opacity 0.
  return `!function(){try{document.body.classList.add("site-page-loading");var p=location.pathname.replace(/\\/+$/,"")||"/",m=${JSON.stringify(PATH_CLASS)},c=m[p]||"";if(!c){if(p.indexOf("/services/")===0||p.indexOf("/capability/")===0||p.indexOf("/technology/")===0||p.indexOf("/aws/services/")===0||p.indexOf("/aws/sdp/")===0||p.indexOf("/us/detroit/")===0)c="page-servicedel-v5";else if(p.indexOf("/capabilities")===0||p.indexOf("/services")===0)c="page-services-v5";else if(p.indexOf("/blogs")===0||p.indexOf("/case-studies")===0||p.indexOf("/whitepapers")===0)c="insights-page"}if(c)document.body.classList.add(c)}catch(e){}document.body.setAttribute("data-site-booted","");setTimeout(function(){try{if(document.body.classList.contains("site-page-loading")){document.body.classList.remove("site-page-loading");document.body.classList.add("site-page-loaded")}}catch(e){}},3500)}();`
}
