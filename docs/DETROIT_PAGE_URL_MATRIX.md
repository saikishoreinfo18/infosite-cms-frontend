# Detroit Page URL Matrix

Verified against legacy backup (`infoservices-nextjs-master`), `src/data/dynamic-routes.json`, and CMS snapshot (`db/payload-snapshot.sql`). Production sitemap matches these five Detroit routes (hub + four services).

**UAT base:** `https://cms-uat.infoservices.com`  
**Production base:** `https://www.infoservices.com`

## Detroit hub and services

| Page | Path | Production URL |
|------|------|----------------|
| Detroit hub | `/us/detroit` | https://www.infoservices.com/us/detroit |
| AI & ML (Detroit) | `/us/detroit/ai-and-ml-services` | https://www.infoservices.com/us/detroit/ai-and-ml-services |
| Azure (Detroit) | `/us/detroit/azure-services` | https://www.infoservices.com/us/detroit/azure-services |
| Databricks (Detroit) | `/us/detroit/databricks-services` | https://www.infoservices.com/us/detroit/databricks-services |
| GCP (Detroit) | `/us/detroit/gcp-services` | https://www.infoservices.com/us/detroit/gcp-services |

Legacy flat slugs (e.g. `/us-detroit-azure-services`) redirect to nested paths above.

## Global → Detroit mapping

| Global capability / technology | Detroit equivalent |
|--------------------------------|------------------|
| `/capability/ai-and-ml-services` | `/us/detroit/ai-and-ml-services` |
| `/technology/azure` | `/us/detroit/azure-services` |
| `/technology/gcp` | `/us/detroit/gcp-services` |
| `/technology/databricks` | `/us/detroit/databricks-services` |
| All other `/capability/*` pages | **No Detroit page** |
| All other `/technology/*` pages (e.g. AWS, Salesforce, ServiceNow) | **No Detroit page** |

## Sources

- `infoservices-nextjs-master/src/data/dynamic-routes.json` — `detroit` array (4 slugs)
- `infoservices-nextjs-master/src/components/Detroit/` — AiMl, Azure, Databricks, Gcp
- `payload-site/src/scripts/importLegacyCapabilityFolderContent.ts` — `DETROIT_SUBPAGES`

Last updated: implementation of client QA observations plan.
