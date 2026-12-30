const TARGET_SELECTOR = '[data-section-nav-label], .page-body h2, h2';
const EXCLUDED_CONTAINERS = [
    '.feature-hero',
    '.card',
    '.wide-card',
    '.modal',
    '[role="dialog"]',
    '.section-nav',
    'aside.detail-side',
].join(', ');
const EXCLUDED_TARGETS = '.feature-hero-title, .card-title';
const WIDE_MEDIA_QUERY = '(min-width: 1025px)';
const SIDE_SLOT_SELECTOR = '[data-section-nav-slot="side"]';
const ACTIVE_THRESHOLD_PADDING = 40;

function joinNodeText(node) {
    if (!node) return '';
    if (node.nodeType === 8) return '';
    const children = node.childNodes;
    if (!children || !children.length) {
        return node.nodeValue ?? node.textContent ?? '';
    }
    let out = '';
    for (const child of children) {
        if (!child || child.nodeType === 8) continue;
        const part = child.nodeType === 3
            ? (child.nodeValue ?? child.textContent ?? '')
            : joinNodeText(child);
        if (!part) continue;
        if (out && !/\s$/.test(out) && !/^\s/.test(part)) {
            out += ' ';
        }
        out += part;
    }
    return out;
}

export function labelForTarget(el) {
    if (!el) return '';
    const explicit = el.dataset?.sectionNavLabel?.trim();
    if (explicit) return explicit;
    return joinNodeText(el).replace(/\s+/g, ' ').trim();
}

export function collectTargets(main) {
    if (!main || typeof main.querySelectorAll !== 'function') return [];
    const seen = new Set();
    const targets = [];
    for (const el of main.querySelectorAll(TARGET_SELECTOR)) {
        if (seen.has(el)) continue;
        seen.add(el);
        if (el.parentElement?.closest?.('details:not([open])')) continue;
        if (typeof el.getClientRects === 'function' && !el.getClientRects().length) continue;
        if (el.closest?.('[data-section-nav-ignore]')) continue;
        if (el.closest?.(EXCLUDED_CONTAINERS)) continue;
        if (el.matches?.(EXCLUDED_TARGETS)) continue;
        if (!labelForTarget(el)) continue;
        targets.push(el);
    }
    return targets;
}

export function computeActiveIndex(tops, threshold, atEnd) {
    if (!tops.length) return -1;
    if (atEnd) return tops.length - 1;
    let active = 0;
    for (let i = 0; i < tops.length; i += 1) {
        if (tops[i] <= threshold) active = i;
    }
    return active;
}

function clearChildren(node) {
    if (typeof node.replaceChildren === 'function') {
        node.replaceChildren();
        return;
    }
    while (node.firstChild) {
        node.removeChild(node.firstChild);
    }
}

function isOnlySelfMutation(records, nav) {
    if (!records || !records.length) return true;
    return records.every(record => {
        if (record.target === nav || nav.contains?.(record.target)) return true;
        const added = record.addedNodes ? Array.from(record.addedNodes) : [];
        const removed = record.removedNodes ? Array.from(record.removedNodes) : [];
        const changed = added.concat(removed);
        return changed.length > 0 && changed.every(node => node === nav);
    });
}

export function init(root) {
    const main = root?.querySelector?.('#main');
    const nav = root?.querySelector?.('.section-nav');
    if (!main || !nav) return null;

    if (main.dataset?.sectionNav === 'off') {
        nav.hidden = true;
        return null;
    }

    const toggle = nav.querySelector?.('.section-nav-toggle');
    const list = nav.querySelector?.('#section-nav-list') || nav.querySelector?.('.section-nav-list');
    if (!toggle || !list) {
        nav.hidden = true;
        return null;
    }

    const win = root.defaultView || (typeof window !== 'undefined' ? window : null);
    const mql = typeof win?.matchMedia === 'function' ? win.matchMedia(WIDE_MEDIA_QUERY) : null;
    const originalParent = nav.parentNode;
    const originalNextSibling = nav.nextSibling;

    let entries = [];
    let current = null;
    let jump = null;
    let navOffset = 0;
    let relocating = false;
    let destroyed = false;
    let rafId = null;
    let mutationObserver = null;
    let resizeObserver = null;

    const isWide = () => Boolean(mql?.matches);
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
    const setOpen = open => toggle.setAttribute('aria-expanded', String(Boolean(open)));

    const runWithoutObserving = fn => {
        relocating = true;
        if (mutationObserver) mutationObserver.disconnect();
        try {
            fn();
        } finally {
            if (mutationObserver && !destroyed) {
                mutationObserver.observe(main, { childList: true, subtree: true });
            }
            relocating = false;
        }
    };

    const updateNavOffset = () => {
        const header = root.querySelector?.('#nav');
        if (!header || typeof header.getBoundingClientRect !== 'function') {
            navOffset = 0;
            return;
        }
        navOffset = Math.round(header.getBoundingClientRect().height);
        root.documentElement?.style?.setProperty?.('--section-nav-top', `${navOffset}px`);
    };

    const revealActive = button => {
        if (!button) return;
        if (
            typeof list.clientHeight !== 'number'
            || typeof list.scrollHeight !== 'number'
            || list.scrollHeight <= list.clientHeight
        ) {
            return;
        }
        const listRect = list.getBoundingClientRect?.();
        const btnRect = button.getBoundingClientRect?.();
        if (!listRect || !btnRect) return;
        if (btnRect.top < listRect.top) {
            list.scrollTop -= listRect.top - btnRect.top;
        } else if (btnRect.bottom > listRect.bottom) {
            list.scrollTop += btnRect.bottom - listRect.bottom;
        }
    };

    const applyActive = index => {
        if (index < 0 || index >= entries.length) {
            current = null;
            toggle.textContent = '';
            return;
        }
        current = entries[index];
        for (let i = 0; i < entries.length; i += 1) {
            if (i === index) {
                entries[i].button.setAttribute('aria-current', 'location');
            } else {
                entries[i].button.removeAttribute('aria-current');
            }
        }
        toggle.textContent = current.label;
        revealActive(current.button);
    };

    const updateActive = () => {
        if (!entries.length) {
            current = null;
            return;
        }
        const scrollY = win?.scrollY ?? 0;
        if (jump && scrollY !== jump.y) jump = null;

        let index = -1;
        if (jump) {
            index = entries.findIndex(entry => entry.target === jump.target);
            if (index === -1) jump = null;
        }
        if (index === -1) {
            const tops = entries.map(entry => entry.target.getBoundingClientRect().top + scrollY);
            const compactOffset = Math.round(toggle.getBoundingClientRect?.().height || 0);
            const threshold = scrollY + navOffset + compactOffset + ACTIVE_THRESHOLD_PADDING;
            const docHeight = root.documentElement?.scrollHeight ?? 0;
            const viewHeight = win?.innerHeight ?? 0;
            const atEnd = docHeight > 0 && viewHeight > 0 && scrollY + viewHeight >= docHeight - 1;
            index = computeActiveIndex(tops, threshold, atEnd);
        }
        applyActive(index);
    };

    const syncPlacement = () => {
        const sideSlot = main.querySelector?.(SIDE_SLOT_SELECTOR);
        if (isWide() && sideSlot) {
            if (nav.parentNode !== sideSlot || sideSlot.firstChild !== nav) {
                runWithoutObserving(() => {
                    sideSlot.insertBefore(nav, sideSlot.firstChild || null);
                });
                setOpen(false);
            }
            return;
        }
        if (originalParent && nav.parentNode !== originalParent) {
            runWithoutObserving(() => {
                const ref = originalNextSibling && originalNextSibling.parentNode === originalParent
                    ? originalNextSibling
                    : (originalNextSibling ? (originalParent.firstChild || null) : null);
                originalParent.insertBefore(nav, ref);
            });
            setOpen(false);
        }
    };

    const onItemClick = (target, index) => {
        setOpen(false);
        if (target.tagName?.toUpperCase?.() === 'DETAILS') {
            target.open = true;
        }
        const focusTarget = target.tagName?.toUpperCase?.() === 'DETAILS'
            ? (target.querySelector?.('summary') || target)
            : target;
        if (focusTarget.tabIndex < 0) focusTarget.tabIndex = -1;
        focusTarget.focus?.({ preventScroll: true });
        target.scrollIntoView?.({ block: 'start', behavior: 'instant' });
        jump = { target, y: win?.scrollY ?? 0 };
        applyActive(index);
    };

    const refresh = () => {
        if (destroyed) return;
        updateNavOffset();
        syncPlacement();

        if (main.dataset?.sectionNav === 'off') {
            entries = [];
            current = null;
            jump = null;
            toggle.textContent = '';
            setOpen(false);
            nav.hidden = true;
            return;
        }

        const targets = collectTargets(main).map(target => ({
            target,
            label: labelForTarget(target),
        }));
        const preservedJump = jump && targets.some(item => item.target === jump.target)
            ? jump
            : null;
        const unchanged = targets.length === entries.length
            && targets.every((item, i) => (
                entries[i].target === item.target && entries[i].label === item.label
            ));

        if (unchanged) {
            if (entries.length >= 2) {
                if (nav.hidden) nav.hidden = false;
                jump = preservedJump;
                updateActive();
            } else {
                nav.hidden = true;
            }
            return;
        }

        runWithoutObserving(() => {
            clearChildren(list);
            if (targets.length < 2) {
                entries = [];
                current = null;
                jump = null;
                toggle.textContent = '';
                setOpen(false);
                nav.hidden = true;
                return;
            }
            entries = targets.map(({ target, label }, index) => {
                const button = root.createElement('button');
                button.type = 'button';
                button.setAttribute?.('type', 'button');
                button.textContent = label;
                button.addEventListener('click', () => onItemClick(target, index));
                list.appendChild(button);
                return { target, label, button };
            });
            nav.hidden = false;
        });

        if (entries.length >= 2) {
            jump = preservedJump;
            updateActive();
        }
    };

    const scheduleRefresh = () => {
        if (destroyed) return;
        if (typeof win?.requestAnimationFrame === 'function') {
            if (rafId !== null) return;
            rafId = win.requestAnimationFrame(() => {
                rafId = null;
                refresh();
            });
            return;
        }
        refresh();
    };

    const onToggleClick = () => {
        if (!entries.length) return;
        const next = !isOpen();
        setOpen(next);
        if (next && current?.button) {
            revealActive(current.button);
            current.button.focus?.({ preventScroll: true });
        }
    };

    const onScroll = () => updateActive();
    const onResize = () => {
        updateNavOffset();
        updateActive();
    };
    const onMediaChange = () => {
        setOpen(false);
        syncPlacement();
        updateActive();
    };
    const onDocumentClick = event => {
        if (isOpen() && !nav.contains?.(event.target)) {
            setOpen(false);
        }
    };
    const onKeyDown = event => {
        if (event.key !== 'Escape' || !isOpen()) return;
        if (nav.contains?.(root.activeElement)) {
            event.preventDefault();
            event.stopPropagation();
            setOpen(false);
            toggle.focus?.();
            return;
        }
        setOpen(false);
    };
    const onFocusOut = event => {
        if (!event.relatedTarget || nav.contains?.(event.relatedTarget)) return;
        setOpen(false);
    };
    const onRefreshEvent = () => refresh();

    toggle.addEventListener('click', onToggleClick);
    nav.addEventListener('focusout', onFocusOut);
    main.addEventListener('toggle', onRefreshEvent, true);
    root.addEventListener('viewmodechange', onRefreshEvent);
    root.addEventListener('sectionnav:refresh', onRefreshEvent);
    root.addEventListener('click', onDocumentClick);
    root.addEventListener('keydown', onKeyDown, true);
    win?.addEventListener?.('scroll', onScroll, { passive: true });
    win?.addEventListener?.('resize', onResize);
    mql?.addEventListener?.('change', onMediaChange);

    if (typeof win?.ResizeObserver === 'function') {
        resizeObserver = new win.ResizeObserver(() => {
            scheduleRefresh();
        });
        resizeObserver.observe(main);
    }

    if (typeof win?.MutationObserver === 'function') {
        mutationObserver = new win.MutationObserver(records => {
            if (relocating || destroyed || isOnlySelfMutation(records, nav)) return;
            scheduleRefresh();
        });
        mutationObserver.observe(main, { childList: true, subtree: true });
    }

    refresh();

    const destroy = () => {
        if (destroyed) return;
        destroyed = true;
        if (rafId !== null) {
            win?.cancelAnimationFrame?.(rafId);
            rafId = null;
        }
        mutationObserver?.disconnect();
        resizeObserver?.disconnect();
        toggle.removeEventListener('click', onToggleClick);
        nav.removeEventListener('focusout', onFocusOut);
        main.removeEventListener('toggle', onRefreshEvent, true);
        root.removeEventListener('viewmodechange', onRefreshEvent);
        root.removeEventListener('sectionnav:refresh', onRefreshEvent);
        root.removeEventListener('click', onDocumentClick);
        root.removeEventListener('keydown', onKeyDown, true);
        win?.removeEventListener?.('scroll', onScroll);
        win?.removeEventListener?.('resize', onResize);
        mql?.removeEventListener?.('change', onMediaChange);
    };

    return { refresh, destroy };
}

if (typeof window !== 'undefined') init(window.document);
