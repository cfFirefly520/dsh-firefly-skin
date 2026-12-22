window.__ModuleLoader__.load({
  id: '@local/dsh-firefly-skin',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    // The full uncropped 1080 x 1920 artwork fills the rail height. Four-sided
    // transparent fades replace any card border. The right asset is mirrored
    // for an inward-facing composition while its title/copyright stay readable.
    const LEFT_ART_URL = require.asset('plugins/@local/dsh-firefly-skin/assets/firefly-left-64c33a5c3c01.webp');
    const RIGHT_ART_URL = require.asset('plugins/@local/dsh-firefly-skin/assets/firefly-right-c006316be2a0.webp');
    const ART_RATIO = 1080 / 1920;
    const COMPOSER_CLEARANCE = 16; // the composer card is 32px wider than the transcript column
    const TOP_GAP = 10;
    const BOTTOM_GAP = 16;
    const EDGE_CLEARANCE = 2;
    const MIN_ART_WIDTH = 118;
    const CONVERSATION_SELECTOR = '[data-conversation-content][data-conversation-variant="main"]';
    const RIGHTBAR_SELECTOR = '[data-sidebar-right-panel][data-sidebar-right-open]';
    const SESSION_PANEL_SELECTOR = '[data-session-panel="docked"], [data-session-panel="overlay"]';
    const WIDTH_PREF_KEY = 'dsh.conversation.contentWidth';
    const DISPLAY_MODES = ['left', 'right', 'both'];
    const LOCALE_NS = 'fireflySkin';
    const SETTINGS_KEY = '@local/dsh-firefly-skin#firefly-skin';

    const MESSAGES = {
      zh: {
        label: '展示位置',
        description: '立绘通高渐隐贴在对话旁，手部完整；伸入正文区域的部分会变为半透明，让文字清晰透出。右侧镜像人物但文字顺序正常。更改会立即生效并保存。',
        left: '仅左侧',
        leftHint: '完整手部，放在对话左侧',
        right: '仅右侧',
        rightHint: '镜像人物、文字正常，放在右侧',
        both: '两侧同时',
        bothHint: '左原图、右镜像；右侧面板下方也会显示',
        summary: '选择《流萤》通高立绘出现在对话左侧、右侧，还是两侧同时出现。',
        saving: '正在保存…',
        saved: '已保存',
        failed: '保存失败，请重试。',
        unavailable: '暂时无法读取或保存这个设置。',
      },
      en: {
        label: 'Placement',
        description: 'The artwork fades in at full height beside the conversation with the hand in frame. Where it reaches into the text column it turns translucent so the text stays readable. The right version mirrors the character but keeps its title and copyright readable. Changes apply and save immediately.',
        left: 'Left only',
        leftHint: 'Completely visible hand, on the left',
        right: 'Right only',
        rightHint: 'Mirrored character, readable text, on the right',
        both: 'Both sides',
        bothHint: 'Original left, mirrored right; shows below right panels too',
        summary: 'Choose whether the full-height Firefly artwork appears on the left, the right, or both sides of the conversation.',
        saving: 'Saving…',
        saved: 'Saved',
        failed: 'Could not save. Please try again.',
        unavailable: 'This setting cannot be read or saved right now.',
      },
    };

    const CSS_TEXT = [
      '.dsh-firefly-skin {',
      '  position: absolute;',
      '  inset: 0;',
      '  z-index: 0;',
      '  overflow: hidden;',
      '  pointer-events: none;',
      '}',
      '.dsh-firefly-skin__rail {',
      '  position: absolute;',
      '  margin: 0;',
      '  padding: 0;',
      '  overflow: hidden;',
      '  pointer-events: none;',
      '  user-select: none;',
      '}',
      '.dsh-firefly-skin__art {',
      '  display: block;',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: contain;',
      '  pointer-events: none;',
      '  user-select: none;',
      '  -webkit-user-drag: none;',
      '}',
    ].join('\n');

    const SETTINGS_CSS_TEXT = [
      '.dsh-firefly-settings { display: flex; flex-direction: column; gap: 12px; max-width: 720px; }',
      '.dsh-firefly-settings__intro { display: flex; flex-direction: column; gap: 4px; }',
      '.dsh-firefly-settings__label { margin: 0; color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 500; line-height: 20px; }',
      '.dsh-firefly-settings__description { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }',
      '.dsh-firefly-settings__options { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }',
      '@media (max-width: 620px) { .dsh-firefly-settings__options { grid-template-columns: 1fr; } }',
      '.dsh-firefly-settings__option { position: relative; display: flex; align-items: flex-start; gap: 10px; min-width: 0; box-sizing: border-box; padding: 12px 13px; border: 0.5px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-md, 12px); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); cursor: pointer; transition: border-color 120ms ease, background-color 120ms ease; }',
      '.dsh-firefly-settings__option:hover { border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); }',
      '.dsh-firefly-settings__option:has(.dsh-firefly-settings__input:checked) { border-color: var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary)); background: color-mix(in srgb, var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary)) 7%, var(--dsw-alias-bg-layer-1)); box-shadow: inset 0 0 0 0.5px var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary)); }',
      '.dsh-firefly-settings__option:has(.dsh-firefly-settings__input:focus-visible) { outline: 2px solid var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary)); outline-offset: 2px; }',
      '.dsh-firefly-settings__option:has(.dsh-firefly-settings__input:disabled) { cursor: default; opacity: 0.65; }',
      '.dsh-firefly-settings__input { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }',
      '.dsh-firefly-settings__radio { display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; width: 16px; height: 16px; margin-top: 1px; box-sizing: border-box; border: 1.5px solid var(--dsw-alias-border-l2); border-radius: 50%; background: var(--dsw-alias-bg-base); }',
      '.dsh-firefly-settings__input:checked + .dsh-firefly-settings__radio { border-color: var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary)); }',
      '.dsh-firefly-settings__input:checked + .dsh-firefly-settings__radio::after { content: ""; display: block; width: 8px; height: 8px; border-radius: 50%; background: var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary)); }',
      '.dsh-firefly-settings__copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }',
      '.dsh-firefly-settings__name { font-size: 14px; font-weight: 500; line-height: 20px; color: var(--dsw-alias-label-primary); }',
      '.dsh-firefly-settings__hint { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }',
      '.dsh-firefly-settings__status { min-height: 18px; margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }',
      '.dsh-firefly-settings__status[data-tone="error"] { color: var(--dsw-alias-state-error-primary); }',
    ].join('\n');

    function px(value) {
      const number = Number.parseFloat(value);
      return Number.isFinite(number) ? number : null;
    }

    function normalizeDisplay(value) {
      return DISPLAY_MODES.includes(value) ? value : 'left';
    }

    /** Mirror of the host's adaptive width rule, used only if its resolved CSS value is unavailable. */
    function fallbackContentWidth(columnWidth) {
      let preference = null;
      try {
        const raw = window.localStorage.getItem(WIDTH_PREF_KEY);
        if (raw !== null) {
          const value = Number(raw);
          if (Number.isFinite(value) && value > 0) preference = value;
        }
      } catch (_) {
        // Storage can be unavailable in a hardened renderer; the adaptive width still works.
      }
      const max = Math.max(640, columnWidth - 176);
      if (preference !== null) return Math.min(Math.max(preference, 640), max);
      return Math.max(680, Math.min(columnWidth * 0.64, 880));
    }

    function hostFrame(layer) {
      const overlayLayer = layer.closest('[data-shell-overlay]');
      return overlayLayer === null ? null : overlayLayer.parentElement;
    }

    function solveLayout(layer, display) {
      const frame = hostFrame(layer);
      if (frame === null) return null;
      const content = frame.querySelector(CONVERSATION_SELECTOR);
      if (content === null) return null;

      const area = layer.getBoundingClientRect();
      const body = content.getBoundingClientRect();
      if (area.width <= 0 || area.height <= 0 || body.width <= 0 || body.height <= 0) return null;

      const phase = content.getAttribute('data-content-phase');
      if (phase === 'settling') return null;

      const computed = window.getComputedStyle(content);
      let textWidth = px(computed.getPropertyValue('--dsh-chat-content-width'));
      if (textWidth === null || textWidth <= 0) textWidth = fallbackContentWidth(body.width);
      const endInset = Math.max(0, px(computed.getPropertyValue('--dsh-chat-end-inset')) || 0);

      const centerX = (body.width - endInset) / 2;
      const composerLeft = centerX - textWidth / 2 - COMPOSER_CLEARANCE;
      const composerRight = centerX + textWidth / 2 + COMPOSER_CLEARANCE;

      // The right sidebar occupies its whole column, so it bounds the gallery.
      // A docked/floating Session panel usually occupies only the upper part
      // of the right gutter; its lower edge becomes the start of the gallery,
      // which lets the mirrored artwork still show beneath it.
      let rightBoundary = body.width - endInset;
      for (const panelNode of frame.querySelectorAll(RIGHTBAR_SELECTOR)) {
        const panel = panelNode.getBoundingClientRect();
        if (panel.width > 0 && panel.height > 0) rightBoundary = Math.min(rightBoundary, panel.left - body.left - 8);
      }
      rightBoundary = Math.max(0, Math.min(body.width, rightBoundary));
      let rightTop = body.top;
      const rightGalleryStart = body.left + composerRight;
      const rightGalleryEnd = body.left + rightBoundary;
      for (const panelNode of frame.querySelectorAll(SESSION_PANEL_SELECTOR)) {
        const panel = panelNode.getBoundingClientRect();
        if (panel.width > 0 && panel.height > 0
          && panel.right > rightGalleryStart && panel.left < rightGalleryEnd) {
          rightTop = Math.max(rightTop, panel.bottom + TOP_GAP);
        }
      }

      const bodyLeft = body.left - area.left;
      const bodyTop = body.top - area.top;
      const top = bodyTop + TOP_GAP;
      const availableHeight = Math.floor(body.bottom - area.top - top - BOTTOM_GAP);
      if (availableHeight <= 0) return null;
      const roomLeft = Math.max(0, composerLeft - EDGE_CLEARANCE);
      const roomRight = Math.max(0, rightBoundary - composerRight - EDGE_CLEARANCE);
      const wantLeft = display === 'left' || display === 'both';
      const wantRight = display === 'right' || display === 'both';

      // The left art fills the available height even when its width reaches
      // into the transcript column (its intruding part is faded below). The
      // right art keeps one fixed, viewport-derived size and never reads the
      // Session panel height, so middle content cannot resize it.
      const fitWidth = function (height) {
        const width = Math.floor(height * ART_RATIO);
        return width >= MIN_ART_WIDTH ? width : null;
      };
      const leftWidth = wantLeft ? fitWidth(availableHeight) : null;
      let rightWidth = null;
      if (wantRight) {
        const candidate = Math.min(Math.floor(availableHeight * ART_RATIO), Math.floor(roomRight));
        if (candidate >= MIN_ART_WIDTH) rightWidth = candidate;
      }
      if (leftWidth === null && rightWidth === null) return null;
      const textLeft = centerX - textWidth / 2;
      const rails = [];
      if (leftWidth !== null) {
        const height = Math.floor(leftWidth / ART_RATIO);
        let mask;
        // If the full-height art reaches the transcript column, fade the
        // intruding part over the text while keeping the gutter opaque.
        if (leftWidth > textLeft + 0.5) {
          const fadeStart = Math.max(0, textLeft - 20);
          const textEdge = Math.min(leftWidth, textLeft);
          mask = 'linear-gradient(to right, #000 0px, #000 ' + fadeStart + 'px, rgba(0, 0, 0, 0.20) ' + textEdge + 'px, rgba(0, 0, 0, 0.08) ' + leftWidth + 'px)';
        }
        rails.push({
          side: 'left',
          x: Math.round(bodyLeft),
          y: Math.round(top + Math.max(0, (availableHeight - height) / 2)),
          width: leftWidth,
          height: height,
          mask: mask,
        });
      }
      if (rightWidth !== null) {
        const height = Math.floor(rightWidth / ART_RATIO);
        const bottomY = top + availableHeight - height;
        const overlap = Math.max(0, Math.ceil((rightTop - area.top) - bottomY));
        if (overlap < height) {
          let topMask;
          if (overlap > 0) {
            // Let the right panel grow without resizing the artwork: the part
            // hidden by the panel is transparent, and the visible art fades in
            // softly from the panel's lower edge instead of starting at a cut.
            const rampEnd = Math.min(height, overlap + 72);
            topMask = 'linear-gradient(to bottom, transparent 0px, transparent ' + overlap + 'px, #000 ' + rampEnd + 'px, #000 100%)';
          }
          rails.push({
            side: 'right',
            x: Math.round(bodyLeft + rightBoundary - rightWidth),
            y: bottomY,
            width: rightWidth,
            height: height,
            mask: topMask,
          });
        }
      }
      return rails.length === 0 ? null : { rails: rails };
    }

    function sameLayout(a, b) {
      if (a === b) return true;
      if (a === null || b === null) return false;
      if (a.rails.length !== b.rails.length) return false;
      return a.rails.every(function (rail, index) {
        const other = b.rails[index];
        return rail.side === other.side && rail.x === other.x && rail.y === other.y
          && rail.width === other.width && rail.height === other.height && rail.mask === other.mask;
      });
    }

    function readDisplay(displayRef) {
      if (displayRef && typeof displayRef.get === 'function') return normalizeDisplay(displayRef.get());
      return 'left';
    }

    function FireflySkin(props) {
      const rootRef = React.useRef(null);
      const displayRef = props.displayRef;
      const activePanelId = props.usePanelInfo(function (info) { return info.activePanelId; });
      const [layout, setLayout] = React.useState(null);

      const subscribeDisplay = React.useCallback(function (onStoreChange) {
        if (displayRef && typeof displayRef.subscribe === 'function') return displayRef.subscribe(onStoreChange);
        return function () {};
      }, [displayRef]);
      const readDisplaySnapshot = React.useCallback(function () { return readDisplay(displayRef); }, [displayRef]);
      const display = React.useSyncExternalStore(subscribeDisplay, readDisplaySnapshot, readDisplaySnapshot);

      React.useLayoutEffect(function () {
        const layer = rootRef.current;
        if (layer === null || activePanelId !== null) {
          setLayout(null);
          return undefined;
        }

        let stopped = false;
        let raf = 0;
        let resizeObserver = null;
        let panelObserver = null;
        let attributeObserver = null;
        let frameObserver = null;
        let content = null;
        let frame = null;

        const publish = function () {
          raf = 0;
          if (stopped) return;
          const next = solveLayout(layer, display);
          setLayout(function (previous) { return sameLayout(previous, next) ? previous : next; });
        };
        const schedule = function () {
          if (!stopped && raf === 0) raf = window.requestAnimationFrame(publish);
        };
        const observePanels = function () {
          if (typeof ResizeObserver !== 'function' || frame === null) return;
          if (panelObserver === null) panelObserver = new ResizeObserver(schedule);
          panelObserver.disconnect();
          for (const node of frame.querySelectorAll(RIGHTBAR_SELECTOR + ', ' + SESSION_PANEL_SELECTOR)) {
            panelObserver.observe(node);
          }
        };
        const bindContent = function () {
          const nextFrame = hostFrame(layer);
          const next = nextFrame === null ? null : nextFrame.querySelector(CONVERSATION_SELECTOR);
          if (next === content && nextFrame === frame) return;
          if (resizeObserver !== null) resizeObserver.disconnect();
          if (attributeObserver !== null) attributeObserver.disconnect();
          resizeObserver = null;
          attributeObserver = null;
          content = next;
          frame = nextFrame;
          if (content !== null && typeof ResizeObserver === 'function') {
            resizeObserver = new ResizeObserver(schedule);
            resizeObserver.observe(layer);
            resizeObserver.observe(content);
          }
          if (content !== null && typeof MutationObserver === 'function') {
            attributeObserver = new MutationObserver(schedule);
            attributeObserver.observe(content, { attributes: true, attributeFilter: ['style', 'data-content-phase'] });
          }
          observePanels();
        };

        bindContent();
        publish();
        schedule();
        window.addEventListener('resize', schedule);
        if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
          document.fonts.ready.then(schedule, function () {});
        }

        // Watch for a right-side panel opening or closing. Its overlay mode
        // does not necessarily resize the conversation body.
        frame = hostFrame(layer);
        if (frame !== null && typeof MutationObserver === 'function') {
          frameObserver = new MutationObserver(function (records) {
            let relevant = false;
            for (const record of records) {
              if (record.type === 'attributes') relevant = true;
              if (record.type === 'childList') {
                for (const node of [...record.addedNodes, ...record.removedNodes]) {
                  if (node.nodeType !== 1) continue;
                  if (node.matches('[data-session-panel], [data-sidebar-right-panel], [data-composer-seat]')
                    || node.querySelector('[data-session-panel], [data-sidebar-right-panel], [data-composer-seat]') !== null) {
                    relevant = true;
                  }
                }
              }
            }
            const nextFrame = hostFrame(layer);
            if (nextFrame !== frame || content === null || !nextFrame.contains(content)) {
              bindContent();
              relevant = true;
            }
            observePanels();
            if (relevant) schedule();
          });
          frameObserver.observe(frame, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['data-sidebar-right-open', 'data-sidebar-right-panel', 'data-session-panel'],
          });
        }

        return function () {
          stopped = true;
          if (raf !== 0) window.cancelAnimationFrame(raf);
          if (resizeObserver !== null) resizeObserver.disconnect();
          if (panelObserver !== null) panelObserver.disconnect();
          if (attributeObserver !== null) attributeObserver.disconnect();
          if (frameObserver !== null) frameObserver.disconnect();
          window.removeEventListener('resize', schedule);
        };
      }, [activePanelId, display]);

      const rails = layout === null ? null : layout.rails.map(function (rail) {
        return h('div', {
          key: rail.side,
          className: 'dsh-firefly-skin__rail',
          'data-side': rail.side,
          style: {
            left: rail.x + 'px',
            top: rail.y + 'px',
            width: rail.width + 'px',
            height: rail.height + 'px',
            maskImage: rail.mask,
            WebkitMaskImage: rail.mask,
          },
        }, h('img', {
          className: 'dsh-firefly-skin__art',
          src: rail.side === 'right' ? RIGHT_ART_URL : LEFT_ART_URL,
          alt: '',
          draggable: false,
          decoding: 'async',
        }));
      });

      return h(React.Fragment, null,
        h('style', { key: 'firefly-skin-style' }, CSS_TEXT),
        h('div', {
          ref: rootRef,
          className: 'dsh-firefly-skin',
          'aria-hidden': 'true',
          'data-dsh-firefly-skin': layout === null ? 'idle' : 'visible',
          'data-dsh-firefly-display': display,
          style: { pointerEvents: 'none' },
        }, rails));
    }

    function FireflySettings(props) {
      const t = props.t;
      const form = props.form;
      const snapshot = form && form.state ? form.state : null;
      const [pending, setPending] = React.useState(null);
      const [notice, setNotice] = React.useState('idle');

      const choose = function (next) {
        if (pending !== null || form === undefined || snapshot === null) return;
        setPending(next);
        setNotice('saving');
        Promise.resolve(form.mutate([{ op: 'set', path: ['display'], value: next }], snapshot.revision))
          .then(function (accepted) { setNotice(accepted ? 'saved' : 'failed'); })
          .catch(function () { setNotice('failed'); })
          .then(function () { setPending(null); });
      };

      if (props.view === 'summary') return t('summary');
      if (!form || !snapshot || snapshot.status === 'unavailable') {
        return h('p', { className: 'dsh-firefly-settings__hint' }, t('unavailable'));
      }

      const current = normalizeDisplay(snapshot.value ? snapshot.value.display : undefined);
      const disabled = pending !== null || snapshot.status !== 'ready' || snapshot.writable === false;
      const options = [
        { value: 'left', label: t('left'), hint: t('leftHint') },
        { value: 'right', label: t('right'), hint: t('rightHint') },
        { value: 'both', label: t('both'), hint: t('bothHint') },
      ];
      const status = pending !== null ? t('saving')
        : notice === 'saved' ? t('saved')
          : notice === 'failed' ? t('failed')
            : snapshot.writable === false ? t('unavailable') : '';

      return h(React.Fragment, null,
        h('style', { key: 'firefly-settings-style' }, SETTINGS_CSS_TEXT),
        h('div', { className: 'dsh-firefly-settings' },
          h('div', { className: 'dsh-firefly-settings__intro' },
            h('p', { className: 'dsh-firefly-settings__label', id: 'dsh-firefly-settings-label' }, t('label')),
            h('p', { className: 'dsh-firefly-settings__description' }, t('description'))),
          h('div', {
            className: 'dsh-firefly-settings__options',
            role: 'radiogroup',
            'aria-labelledby': 'dsh-firefly-settings-label',
          }, options.map(function (option) {
            return h('label', { key: option.value, className: 'dsh-firefly-settings__option' },
              h('input', {
                className: 'dsh-firefly-settings__input',
                type: 'radio',
                name: 'dsh-firefly-display',
                value: option.value,
                checked: current === option.value,
                disabled: disabled,
                onChange: function () { choose(option.value); },
              }),
              h('span', { className: 'dsh-firefly-settings__radio', 'aria-hidden': 'true' }),
              h('span', { className: 'dsh-firefly-settings__copy' },
                h('span', { className: 'dsh-firefly-settings__name' }, option.label),
                h('span', { className: 'dsh-firefly-settings__hint' }, option.hint)));
          })),
          h('p', {
            className: 'dsh-firefly-settings__status',
            role: 'status',
            'aria-live': 'polite',
            'data-tone': notice === 'failed' || snapshot.writable === false ? 'error' : 'normal',
          }, status)));
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx, config) {
        const displayRef = config === undefined || config === null ? undefined : config.display;
        ctx.effect(function () {
          return ctx.locale.register(LOCALE_NS, { zh: MESSAGES.zh, en: MESSAGES.en });
        }, 'firefly-skin: settings copy');
        ctx.slots.inject('shell.overlay', function () {
          return ctx.slots.register({
            name: 'shell.overlay',
            id: 'firefly-skin-ambient',
            order: 30,
            inject: function () { return { displayRef: displayRef }; },
          }, FireflySkin);
        });
        ctx.slots.inject('plugins.row.config', function () {
          return ctx.slots.register({
            name: 'plugins.row.config',
            key: SETTINGS_KEY,
            locale: LOCALE_NS,
          }, FireflySettings);
        });
      },
    };
  },
});
