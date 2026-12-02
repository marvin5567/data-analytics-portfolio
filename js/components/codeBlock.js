/**
 * Code Block Component
 * Syntax-highlighted code blocks with a filename label and copy button.
 */

const COPY_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="1.5"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg>`;
const CHECK_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12 5 5L20 6"/></svg>`;

/**
 * Renders a styled code block.
 * @param {string} code - The source code string
 * @param {string} language - Language identifier (python, sql, json, etc.)
 * @param {string} [filename] - Optional filename to display in header
 * @returns {string} HTML string
 */
export function renderCodeBlock(code, language, filename) {
  return `
    <div class="code-block">
      <div class="code-block-header">
        <span class="code-block-filename">${escapeHTML(filename || language || 'code')}</span>
        <button class="code-block-copy" type="button" data-copy aria-label="Copy code">
          ${COPY_ICON}
          <span>Copy</span>
        </button>
      </div>
      <pre><code class="language-${escapeHTML(language || 'plaintext')}">${escapeHTML(code)}</code></pre>
    </div>
  `;
}

function escapeHTML(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function highlight(root) {
  if (!window.hljs) return false;
  root.querySelectorAll('pre code').forEach((block) => {
    if (block.dataset.highlighted === 'yes') return;
    try {
      window.hljs.highlightElement(block);
    } catch {
      /* highlighting is decorative — never block the panel */
    }
  });
  return true;
}

/**
 * Initialises code blocks inside a root element:
 * - runs Highlight.js when it is available
 * - wires copy-to-clipboard buttons once per button
 */
export function initCodeBlocks(root = document) {
  if (!highlight(root)) {
    window.addEventListener('load', () => highlight(root), { once: true });
  }

  root.querySelectorAll('[data-copy]').forEach((button) => {
    if (button.dataset.copyReady === 'yes') return;
    button.dataset.copyReady = 'yes';

    button.addEventListener('click', async () => {
      const codeBlock = button.closest('.code-block');
      const codeEl = codeBlock?.querySelector('code');
      if (!codeEl) return;

      const label = button.querySelector('span');

      try {
        await navigator.clipboard.writeText(codeEl.textContent);
        button.innerHTML = `${CHECK_ICON}<span>Copied</span>`;
        button.classList.add('copied');

        setTimeout(() => {
          button.innerHTML = `${COPY_ICON}<span>Copy</span>`;
          button.classList.remove('copied');
        }, 2000);
      } catch {
        if (label) label.textContent = 'Press Ctrl+C';
      }
    });
  });
}
