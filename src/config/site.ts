export interface SocialLink {
  readonly id: string
  readonly href: string
  readonly icon: string
  readonly label: string
}

/** An href of "#" hides the link (same behavior as the original HTML landing). */
const PLACEHOLDER_HREF = '#'

const ALL_LINKS: readonly SocialLink[] = [
  { id: 'twitter', href: 'https://twitter.com/FractalGStudio', icon: 'fa-brands fa-x-twitter', label: 'X (Twitter)' },
  { id: 'github', href: 'https://github.com/FRACTAL-GAME-STUDIOS', icon: 'fa-brands fa-github', label: 'GitHub' },
  { id: 'discord', href: 'https://discord.gg/v7h3PnssaS', icon: 'fa-brands fa-discord', label: 'Discord' },
  { id: 'tiktok', href: PLACEHOLDER_HREF, icon: 'fa-brands fa-tiktok', label: 'TikTok' },
  { id: 'instagram', href: PLACEHOLDER_HREF, icon: 'fa-brands fa-instagram', label: 'Instagram' },
  { id: 'youtube', href: 'https://www.youtube.com/@fractalgamestudios', icon: 'fa-brands fa-youtube', label: 'YouTube' },
]

export const SOCIAL_LINKS: readonly SocialLink[] = ALL_LINKS.filter((link) => link.href !== PLACEHOLDER_HREF)
