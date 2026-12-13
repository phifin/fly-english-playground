import {escapeText as esc} from './learning-doors.js';

// The whole edition is shared by its corrections. Each button carries only
// paragraph numbers, never a second copy of the passage or a learner response.
export function sourceLink(label, anchors = []) {
  const ids = [...new Set(anchors.filter(Number.isInteger))].join(' ');
  return `<button type="button" class="full-source-link" aria-haspopup="dialog" aria-controls="full-source" data-read-source="${ids}">${esc(label)} <span aria-hidden="true">↗</span></button>`;
}

export function sourceReview(body,title,content,t,tools='') {
  return `<source-review>${body}<dialog id="full-source" aria-labelledby="source-title">
    <header><h2 id="source-title" lang="en" translate="no">${esc(title)}</h2>
      <button type="button" data-close-source>${t('Close','Đóng')}</button></header>
    ${tools}
    <div class="source-scroll" tabindex="0" role="region" aria-labelledby="source-title">${content}</div>
  </dialog></source-review>`;
}

if (globalThis.customElements && !customElements.get('source-review')) {
  customElements.define('source-review', class extends HTMLElement {
    connectedCallback() {
      const dialog = this.querySelector('dialog');
      const scroll = dialog.querySelector('.source-scroll');
      dialog.onclose = () => {
        if (dialog.open || !this.isConnected) return;
        this.trigger?.focus({preventScroll:true});
      };
      this.onclick = event => {
        if (event.target.closest('[data-close-source]')) { dialog.close(); return; }
        const trigger = event.target.closest('[data-read-source]');
        if (!trigger || dialog.open) return;
        this.trigger = trigger;
        const targets = new Set(trigger.dataset.readSource.split(' '));
        for (const block of scroll.querySelectorAll('[data-source-block]')) {
          block.toggleAttribute('data-related', targets.has(block.dataset.sourceBlock));
        }
        dialog.showModal();
        const first = scroll.querySelector('[data-related]');
        scroll.scrollTop = 0;
        if (first) {
          scroll.scrollTop = Math.max(0, first.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 22);
        }
        scroll.focus({preventScroll:true});
      };
    }
  });
}
