// ReviewKit Widget — vanilla JS embed
// Usage: <script src="https://cdn.reviewkit.threestack.io/widget.js" data-api-key="..."></script>

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

;(function() {
  const script = document.currentScript as HTMLScriptElement | null
  const apiKey = script?.dataset.apiKey
  if (!apiKey) return

  window.ReviewKit = {
    apiKey,
    baseUrl: 'https://reviewkit.threestack.io',
    identify(userId: string, email?: string) {
      (this as any)._userId = userId;
      (this as any)._email = email
    },
    showReviewPrompt(opts: { npsScore?: number; sentiment?: 'positive' | 'negative' | 'neutral' }) {
      // POST to API, render modal if configured
      fetch(`${this.baseUrl}/api/widget/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-API-Key': this.apiKey! },
        body: JSON.stringify({
          userId: (this as any)._userId,
          email: (this as any)._email,
          npsScore: opts.npsScore,
          sentiment: opts.sentiment || (opts.npsScore != null ? (opts.npsScore >= 9 ? 'positive' : opts.npsScore <= 6 ? 'negative' : 'neutral') : 'neutral'),
        }),
      })
        .then(r => r.json())
        .then(data => {
          if (data.show) renderModal(data)
        })
    }
  }

  function renderModal(data: any) {
    // Render review platform buttons or feedback form
    const overlay = document.createElement('div')
    overlay.id = 'reviewkit-overlay'
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:99999;display:flex;align-items:center;justify-content:center'

    const modal = document.createElement('div')
    modal.style.cssText = 'background:#fff;border-radius:12px;padding:32px;max-width:480px;width:90%;text-align:center;font-family:system-ui,sans-serif'

    if (data.sentiment === 'positive') {
      modal.innerHTML = `
        <div style="font-size:2rem;margin-bottom:12px">⭐</div>
        <h2 style="margin:0 0 8px;font-size:1.25rem">Glad you're happy!</h2>
        <p style="color:#666;margin:0 0 20px">Mind leaving us a quick review?</p>
        <div id="reviewkit-platforms" style="display:flex;flex-direction:column;gap:10px">
          ${(data.platforms || []).map((p: any) => `
            <a href="${escapeHtml(p.url)}?reviewkit_req=${escapeHtml(data.requestId)}" target="_blank" rel="noopener noreferrer"
               onclick="ReviewKit._trackClick(${JSON.stringify(data.requestId)},${JSON.stringify(p.id)})"
               style="display:block;padding:12px 20px;background:#f5f5f5;border-radius:8px;text-decoration:none;color:#333;font-weight:500;border:1px solid #eee">
               ${escapeHtml(p.name)}
            </a>`).join('')}
        </div>
        <button onclick="document.getElementById('reviewkit-overlay').remove()"
          style="margin-top:16px;background:none;border:none;color:#999;cursor:pointer;font-size:.875rem">Maybe later</button>
      `
    } else {
      modal.innerHTML = `
        <div style="font-size:2rem;margin-bottom:12px">💬</div>
        <h2 style="margin:0 0 8px;font-size:1.25rem">Help us improve</h2>
        <p style="color:#666;margin:0 0 16px">What can we do better?</p>
        <textarea id="reviewkit-feedback" rows="4" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #ddd;border-radius:8px;font-size:.9rem;resize:vertical" placeholder="Your feedback..."></textarea>
        <button onclick="ReviewKit._submitFeedback('${data.requestId}')"
          style="width:100%;margin-top:12px;padding:12px;background:#000;color:#fff;border:none;border-radius:8px;font-size:1rem;cursor:pointer">Send Feedback</button>
        <button onclick="document.getElementById('reviewkit-overlay').remove()"
          style="margin-top:8px;background:none;border:none;color:#999;cursor:pointer;font-size:.875rem;display:block;margin:8px auto 0">Skip</button>
      `
    }

    overlay.appendChild(modal)
    document.body.appendChild(overlay)
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove() })
  }

  (window as any).ReviewKit._trackClick = function(requestId: string, platformId: string) {
    fetch(`${(window as any).ReviewKit.baseUrl}/api/widget/click`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': (window as any).ReviewKit.apiKey },
      body: JSON.stringify({ requestId, platformId }),
    })
  }

  ;(window as any).ReviewKit._submitFeedback = function(requestId: string) {
    const msg = (document.getElementById('reviewkit-feedback') as HTMLTextAreaElement)?.value
    if (!msg?.trim()) return
    fetch(`${(window as any).ReviewKit.baseUrl}/api/widget/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key': (window as any).ReviewKit.apiKey },
      body: JSON.stringify({ requestId, message: msg }),
    }).then(() => {
      document.getElementById('reviewkit-overlay')?.remove()
    })
  }
})()

declare global {
  interface Window {
    ReviewKit: {
      apiKey: string | undefined
      baseUrl: string
      identify: (userId: string, email?: string) => void
      showReviewPrompt: (opts: { npsScore?: number; sentiment?: 'positive' | 'negative' | 'neutral' }) => void
    }
  }
}
