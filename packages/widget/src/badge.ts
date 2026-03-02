/**
 * ReviewKit Star Badge Widget
 * Usage: <script src="widget.js" data-badge="true" data-project="PROJECT_ID">
 * Renders a compact badge showing star icon + "X reviews collected" with platform logos.
 * Mount to document.body as fixed bottom-right element (or inline if data-inline).
 */

const PLATFORM_LOGOS: Record<string, string> = {
  g2: '🟠',
  capterra: '🔵',
  producthunt: '🔴',
  appstore: '⚫',
  googleplay: '🟢',
  trustpilot: '🟩',
  custom: '⭐',
}

interface BadgeData {
  avgClickRate: number
  totalRequests: number
  platforms: string[]
}

function getApiBase(): string {
  const scripts = document.querySelectorAll<HTMLScriptElement>('script[data-project]')
  for (const s of Array.from(scripts)) {
    if (s.src) {
      try {
        const url = new URL(s.src)
        return url.origin
      } catch {
        // ignore
      }
    }
  }
  return ''
}

function getScriptTag(): HTMLScriptElement | null {
  const scripts = document.querySelectorAll<HTMLScriptElement>('script[data-badge="true"]')
  return scripts[scripts.length - 1] ?? null
}

function renderBadge(data: BadgeData, projectId: string, inline: boolean): HTMLElement {
  const badge = document.createElement('div')
  badge.id = 'reviewkit-badge'

  const reviews = data.totalRequests > 1000
    ? (Math.round(data.totalRequests / 100) / 10) + 'k'
    : String(data.totalRequests)

  const platformIcons = data.platforms
    .slice(0, 3)
    .map((p) => PLATFORM_LOGOS[p] ?? '⭐')
    .join(' ')

  const styles: Partial<CSSStyleDeclaration> = inline
    ? {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 14px',
        background: 'white',
        border: '1px solid #e2e8f0',
        borderRadius: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '13px',
        color: '#0f172a',
        textDecoration: 'none',
        cursor: 'pointer',
      }
    : {
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: '9999',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 16px',
        background: 'white',
        border: '1px solid #e2e8f0',
        borderRadius: '24px',
        boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        fontSize: '13px',
        color: '#0f172a',
        textDecoration: 'none',
        cursor: 'pointer',
        transition: 'transform 0.15s, box-shadow 0.15s',
      }

  Object.assign(badge.style, styles)

  badge.innerHTML = `
    <span style="font-size:16px;">⭐</span>
    <span style="font-weight:600;">${reviews} reviews collected</span>
    ${platformIcons ? `<span style="font-size:11px;opacity:0.6;">${platformIcons}</span>` : ''}
  `

  if (!inline) {
    badge.addEventListener('mouseenter', () => {
      badge.style.transform = 'translateY(-2px)'
      badge.style.boxShadow = '0 6px 20px rgba(0,0,0,0.16)'
    })
    badge.addEventListener('mouseleave', () => {
      badge.style.transform = ''
      badge.style.boxShadow = '0 4px 16px rgba(0,0,0,0.12)'
    })
  }

  return badge
}

async function init(): Promise<void> {
  const scriptTag = getScriptTag()
  if (!scriptTag) return

  const projectId = scriptTag.getAttribute('data-project')
  if (!projectId) return

  const isInline = scriptTag.hasAttribute('data-inline')
  const apiBase = getApiBase()

  try {
    const res = await fetch(`${apiBase}/api/widget/badge/${projectId}`)
    if (!res.ok) return

    const data = (await res.json()) as BadgeData
    if (data.totalRequests === 0) return // Don't show empty badge

    const badge = renderBadge(data, projectId, isInline)

    if (isInline) {
      scriptTag.parentNode?.insertBefore(badge, scriptTag)
    } else {
      document.body.appendChild(badge)
    }
  } catch {
    // Silently fail — don't break the host page
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { void init() })
} else {
  void init()
}
