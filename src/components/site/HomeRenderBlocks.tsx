'use client'

import { RenderBlocks } from '@/components/RenderBlocks'

type Block = Record<string, unknown> & { blockType?: string; id?: string | null }

/** @deprecated Use `<RenderBlocks layoutContext="home" />` — thin wrapper kept for imports. */
export function HomeRenderBlocks({
  blocks,
  aiSearchEnabled = false,
}: {
  blocks?: Block[] | null
  aiSearchEnabled?: boolean
}) {
  return <RenderBlocks blocks={blocks as never} aiSearchEnabled={aiSearchEnabled} layoutContext="home" />
}
