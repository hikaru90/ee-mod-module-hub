import type { Component } from 'svelte'
import Box from '@lucide/svelte/icons/box'
import Brain from '@lucide/svelte/icons/brain'
import Building2 from '@lucide/svelte/icons/building-2'
import CalendarDays from '@lucide/svelte/icons/calendar-days'
import Contact from '@lucide/svelte/icons/contact'
import FolderKanban from '@lucide/svelte/icons/folder-kanban'
import Globe from '@lucide/svelte/icons/globe'
import Handshake from '@lucide/svelte/icons/handshake'
import HardDrive from '@lucide/svelte/icons/hard-drive'
import LifeBuoy from '@lucide/svelte/icons/life-buoy'
import Mail from '@lucide/svelte/icons/mail'
import MessagesSquare from '@lucide/svelte/icons/messages-square'
import Palette from '@lucide/svelte/icons/palette'
import Search from '@lucide/svelte/icons/search'
import Settings from '@lucide/svelte/icons/settings'
import ShieldCheck from '@lucide/svelte/icons/shield-check'
import Sparkles from '@lucide/svelte/icons/sparkles'
import Sunrise from '@lucide/svelte/icons/sunrise'
import UsersRound from '@lucide/svelte/icons/users-round'
import Video from '@lucide/svelte/icons/video'
import WandSparkles from '@lucide/svelte/icons/wand-sparkles'
import { PUBLISHED_SHELL } from 'eigen-sdk/official/published'
import type { ShellIcon } from 'eigen-sdk/official/shell'

/** The icon an official module may name in its shell contribution, rendered (every SHELL_ICONS name). */
const SHELL_ICON_COMPONENTS: Record<ShellIcon, Component> = {
  'calendar-days': CalendarDays,
  contact: Contact,
  globe: Globe,
  handshake: Handshake,
  'hard-drive': HardDrive,
  'life-buoy': LifeBuoy,
  'messages-square': MessagesSquare,
  palette: Palette,
  search: Search,
  sunrise: Sunrise,
  'users-round': UsersRound,
  video: Video,
  'wand-sparkles': WandSparkles,
}

/** Presentation only: the core's own areas' icons; any other module gets the generic box. */
export const CORE_ICONS: Record<string, Component> = {
  company: Building2,
  settings: Settings,
  email: Mail,
  // The Memory module's entry is Projects (wish b3333130); the brain mark stays the Ask bar's.
  memory: FolderKanban,
  brain: Brain,
  // Not modules, but areas with a page header (their mark).
  assistant: Sparkles,
  security: ShieldCheck,
}

/** The core's icons plus each official module's from its published shell contribution (icon null: the box). */
function icons(): Record<string, Component> {
  const out: Record<string, Component> = { ...CORE_ICONS }
  for (const shell of PUBLISHED_SHELL) {
    const icon: ShellIcon | null = shell.icon
    if (!icon) continue
    if (Object.hasOwn(out, shell.module)) throw new Error(`module icons: ${shell.module} is declared twice`)
    out[shell.module] = SHELL_ICON_COMPONENTS[icon]
  }
  return out
}

const ICONS = icons()

export function iconFor(id: string): Component {
  return ICONS[id] ?? Box
}
