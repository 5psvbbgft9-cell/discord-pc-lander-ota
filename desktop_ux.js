        (() => {
            "use strict";

            const host = (window.location && window.location.hostname || "").toLowerCase();
            const isDiscordHost =
                host === "discord.com" ||
                host.endsWith(".discord.com") ||
                host === "discordapp.com" ||
                host.endsWith(".discordapp.com");

            if (!isDiscordHost) {
                return;
            }

            if (window.__landerDesktopUXInstalled) {
                return;
            }
            window.__landerDesktopUXInstalled = true;

            const __UXBC = window.__landerUXBootConfig || {};
            const NATIVE_HANDLER = typeof __UXBC.nativeHandler === "string" ? __UXBC.nativeHandler : "discordNative";

            function postNative(payload) {
                try {
                    const handlers = window.webkit && window.webkit.messageHandlers;
                    if (handlers && handlers[NATIVE_HANDLER] && typeof handlers[NATIVE_HANDLER].postMessage === "function") {
                        handlers[NATIVE_HANDLER].postMessage(payload);
                    }
                } catch (_) {}
            }

            // 1. Force desktop platform-win class on <html>
            let syncingPlatformClass = false;
            function ensureDesktopPlatformClass() {
                if (syncingPlatformClass) return;
                const root = document.documentElement;
                if (!root) return;
                const needsRemove = root.classList.contains("platform-web");
                const needsAdd = !root.classList.contains("platform-win") && !root.classList.contains("platform-osx");
                if (!needsRemove && !needsAdd) return;

                syncingPlatformClass = true;
                try {
                    if (needsRemove) root.classList.remove("platform-web");
                    if (needsAdd) root.classList.add("platform-win");
                    if (window.__landerHookStreamHidden === true && !root.classList.contains("lander-hook-stealth")) {
                        root.classList.add("lander-hook-stealth");
                    }
                    if (window.__landerHookUserVisible === false && !root.classList.contains("lander-hook-hidden")) {
                        root.classList.add("lander-hook-hidden");
                    }
                } finally {
                    syncingPlatformClass = false;
                }
            }

            function installDesktopCSS() {
                if (document.getElementById("lander-desktop-pc-css")) return;
                const style = document.createElement("style");
                style.id = "lander-desktop-pc-css";
                style.textContent = [
                    ":root {",
                    "  --ios-safe-top: 0px;",
                    "  --ios-safe-bottom: 0px;",
                    "  --ios-safe-left: 0px;",
                    "  --ios-safe-right: 0px;",
                    "}",
                    "/* iOS v12.25 Ultra-Fluid 60/120 FPS GPU Diet + Instant Modals/Edit Channel + Dual-DC Background Freeze (100% preserves green speaking rings!) */",
                    "/* ZERO universal '*' or ':has()' selectors so opening Edit Channel / Settings / switching servers is instant! */",
                    "[class*='backdrop_'], [class*='blur_'], [class*='glass_'], [class*='popout_'], [class*='menu_'] { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; -webkit-filter: none !important; filter: none !important; }",
                    "[class*='scroller_'] { -webkit-overflow-scrolling: touch !important; overscroll-behavior: contain !important; scroll-behavior: auto !important; contain: layout style !important; }",
                    "/* v12.13: NO content-visibility on chat messages (it caused cascading ResizeObserver relayouts on every channel switch) */",
                    "[class*='membersWrap_'], [class*='tile_'], [class*='participant_'], [class*='member_'], [class*='voiceUser_'] { contain: layout style !important; }",
                    "[class*='messageListItem_'], [class*='channel_'], [class*='listItem_'], [class*='member_'], [class*='voiceUser_'], [class*='interactive_'], [class*='containerDefault_'] { transition: none !important; box-shadow: none !important; }",
                    "[class*='layer_'], [class*='standardSidebarView_'], [class*='modal_'], [class*='modalRoot_'], [class*='popout_'], [class*='menu_'], [class*='backdrop_'] { transition: none !important; animation: none !important; }",
                    "[class*='avatarDecoration_'], [class*='profileEffects_'], [class*='profileEffect_'], [class*='nameplate_'], [class*='effect_'] { display: none !important; animation: none !important; }",
                    "[class*='shimmer_'], [class*='skeleton_'], [class*='typingDots_'], [class*='sparkles_'], [class*='confetti_'], [class*='lottie_'] { animation: none !important; }",
                    "/* v12.27: NEVER set visibility:hidden on #app-mount (it evicted GPU tiles & caused 1.5s freezes/white flashes on DC1<->DC2 switch!) */",
                    "html.lander-dc1-bg * { animation-play-state: paused !important; transition: none !important; }",
                    "html.lander-dc1-bg video, html.lander-dc1-bg canvas { visibility: hidden !important; }",
                    "img { decoding: async; }",
                    "html, body, #app-mount {",
                    "  -webkit-text-size-adjust: none !important;",
                    "  text-size-adjust: none !important;",
                    "  touch-action: manipulation !important;",
                    "}",
                    "html, body {",
                    "  width: var(--lander-vw, 100%) !important;",
                    "  height: var(--lander-vh, 100%) !important;",
                    "  margin: 0 !important;",
                    "  overflow: hidden !important;",
                    "  background-color: #1e1f22 !important;",
                    "  overscroll-behavior: none !important;",
                    "  -webkit-tap-highlight-color: transparent !important;",
                    "}",
                    "input, textarea, select, [contenteditable='true'] {",
                    "  font-size: max(16px, 1em) !important;",
                    "  touch-action: manipulation !important;",
                    "}",
                    "#app-mount {",
                    "  width: var(--lander-vw, 100%) !important;",
                    "  height: var(--lander-vh, 100%) !important;",
                    "  box-sizing: border-box !important;",
                    "  padding-top: var(--ios-safe-top, 0px) !important;",
                    "  padding-bottom: var(--ios-safe-bottom, 0px) !important;",
                    "  padding-left: var(--ios-safe-left, 0px) !important;",
                    "  padding-right: var(--ios-safe-right, 0px) !important;",
                    "  background-color: #1e1f22 !important;",
                    "}",
                    "/* v10.35 Authentic Discord PC Windows 2026 Visual Refresh Top Bar & Layout Fix (Zero Top Clipping!) */",
                    ":root, html.platform-win, html.visual-refresh, .visual-refresh {",
                    "  --custom-app-top-bar-height: 36px !important;",
                    "}",
                    "#app-mount [class*='base_'] > [class*='bar_'],",
                    "#app-mount [class*='titleBar_'] {",
                    "  height: 36px !important;",
                    "  min-height: 36px !important;",
                    "  max-height: 36px !important;",
                    "  margin-top: 0 !important;",
                    "  top: 0 !important;",
                    "  padding-top: 0 !important;",
                    "  padding-bottom: 0 !important;",
                    "  padding-left: 8px !important;",
                    "  padding-right: 0 !important;",
                    "  display: flex !important;",
                    "  align-items: center !important;",
                    "  box-sizing: border-box !important;",
                    "  overflow: visible !important;",
                    "  z-index: 120 !important;",
                    "}",
                    "#app-mount [class*='bar_'] > [class*='leading_'],",
                    "#app-mount [class*='bar_'] > [class*='title_'],",
                    "#app-mount [class*='bar_'] > [class*='trailing_'] {",
                    "  height: 36px !important;",
                    "  min-height: 36px !important;",
                    "  display: flex !important;",
                    "  align-items: center !important;",
                    "  margin-top: 0 !important;",
                    "  padding-top: 0 !important;",
                    "  padding-bottom: 0 !important;",
                    "  transform: none !important;",
                    "}",
                    "#app-mount [class*='bar_'] > [class*='title_'] {",
                    "  gap: 6px !important;",
                    "  line-height: 1.2 !important;",
                    "}",
                    "#app-mount [class*='bar_'] > [class*='trailing_'] {",
                    "  gap: 2px !important;",
                    "}",
                    "/* Authentic Windows Desktop thin dark scrollbars */",
                    "::-webkit-scrollbar {",
                    "  width: 8px !important;",
                    "  height: 8px !important;",
                    "}",
                    "::-webkit-scrollbar-track {",
                    "  background: rgba(0, 0, 0, 0.16) !important;",
                    "}",
                    "::-webkit-scrollbar-thumb {",
                    "  background: rgba(255, 255, 255, 0.18) !important;",
                    "  border-radius: 999px !important;",
                    "  border: 2px solid transparent !important;",
                    "  background-clip: padding-box !important;",
                    "}",
                    "/* Hide web-only Download Desktop App banners & nags */",
                    "#app-download-button,",
                    "[data-list-item-id='guildsnav___app-download-button'],",
                    "[class*='downloadApps_'],",
                    "[class*='mobileWebBanner_'] {",
                    "  display: none !important;",
                    "}",
                    "#app-mount [role='listitem'],",
                    "#app-mount [role='treeitem'],",
                    "#app-mount [role='button'],",
                    "#app-mount [role='article'],",
                    "#app-mount nav,",
                    "#app-mount img {",
                    "  -webkit-touch-callout: none !important;",
                    "}",
                    "#app-mount input, #app-mount textarea, #app-mount [contenteditable='true'], #app-mount [role='textbox'] {",
                    "  -webkit-touch-callout: default !important;",
                    "  -webkit-user-select: text !important;",
                    "  user-select: text !important;",
                    "}",
                    ".lander-touch-hovered [class*='buttonContainer_'],",
                    ".lander-touch-hovered [class*='buttons_'] {",
                    "  opacity: 1 !important;",
                    "  pointer-events: auto !important;",
                    "  visibility: visible !important;",
                    "}",
                    "html.lander-hook-stealth #yex-root,",
                    "html.lander-hook-stealth #yex-prio-btn,",
                    "html.lander-hook-stealth #yex-deaf-btn,",
                    "html.lander-hook-stealth #yex-debug-overlay,",
                    "html.lander-hook-stealth #pv-wider,",
                    "html.lander-hook-stealth #quickhaas,",
                    "html.lander-hook-stealth #pnp,",
                    "html.lander-hook-stealth #polarity,",
                    "html.lander-hook-stealth #fpx-bar,",
                    "html.lander-hook-stealth [id^='yex-inc-'],",
                    "html.lander-hook-hidden #yex-root,",
                    "html.lander-hook-hidden #yex-prio-btn,",
                    "html.lander-hook-hidden #yex-deaf-btn,",
                    "html.lander-hook-hidden #yex-debug-overlay,",
                    "html.lander-hook-hidden #pv-wider,",
                    "html.lander-hook-hidden #quickhaas,",
                    "html.lander-hook-hidden #pnp,",
                    "html.lander-hook-hidden #polarity,",
                    "html.lander-hook-hidden #fpx-bar,",
                    "html.lander-hook-hidden [id^='yex-inc-'] {",
                    "  display: none !important;",
                    "  visibility: hidden !important;",
                    "  opacity: 0 !important;",
                    "  pointer-events: none !important;",
                    "}"
                ].join("\n");
                (document.head || document.documentElement).appendChild(style);
            }

            window.__landerSetHookStreamHidden = function (hidden) {
                window.__landerHookStreamHidden = Boolean(hidden);
                if (document.documentElement) {
                    document.documentElement.classList.toggle("lander-hook-stealth", Boolean(hidden));
                }
            };

            window.__landerSetHookUserVisible = function (visible) {
                window.__landerHookUserVisible = Boolean(visible);
                if (document.documentElement) {
                    document.documentElement.classList.toggle("lander-hook-hidden", !visible);
                }
            };

            // 2. Long-press (450ms) -> Desktop Right-Click (contextmenu) + haptic bridge
            let pressTimer = null;
            let pressStartX = 0;
            let pressStartY = 0;
            let suppressNextClick = false;
            let suppressClickTimer = null;

            function isEditableElement(el) {
                if (!el || !(el instanceof Element)) return false;
                if (el.closest("input, textarea, [contenteditable='true'], [role='textbox'], select")) {
                    return true;
                }
                const sel = window.getSelection && window.getSelection();
                if (sel && sel.type === "Range" && String(sel).trim().length > 0) {
                    return true;
                }
                return false;
            }

            function cancelLongPress() {
                if (pressTimer !== null) {
                    clearTimeout(pressTimer);
                    pressTimer = null;
                }
            }

            function armSuppressNextClick() {
                suppressNextClick = true;
                if (suppressClickTimer !== null) clearTimeout(suppressClickTimer);
                suppressClickTimer = setTimeout(() => {
                    suppressNextClick = false;
                    suppressClickTimer = null;
                }, 450);
            }

            document.addEventListener("click", (e) => {
                if (suppressNextClick) {
                    suppressNextClick = false;
                    e.preventDefault();
                    e.stopPropagation();
                }
            }, true);

            document.addEventListener("touchstart", (e) => {
                cancelLongPress();
                if (!e.touches || e.touches.length !== 1) return;
                const touch = e.touches[0];
                const startTarget = e.target;
                if (isEditableElement(startTarget)) return;

                pressStartX = touch.clientX;
                pressStartY = touch.clientY;
                const screenX = touch.screenX;
                const screenY = touch.screenY;

                pressTimer = setTimeout(() => {
                    pressTimer = null;
                    const target = document.elementFromPoint(pressStartX, pressStartY) || startTarget;
                    if (!target || isEditableElement(target)) return;

                    armSuppressNextClick();
                    postNative({ type: "haptic", style: "contextMenu" });

                    const eventInit = {
                        bubbles: true,
                        cancelable: true,
                        view: window,
                        button: 2,
                        buttons: 2,
                        clientX: pressStartX,
                        clientY: pressStartY,
                        screenX: screenX,
                        screenY: screenY
                    };
                    try {
                        target.dispatchEvent(new MouseEvent("mousedown", eventInit));
                        target.dispatchEvent(new MouseEvent("contextmenu", eventInit));
                    } catch (_) {}
                }, 450);
            }, { passive: true, capture: true });

            document.addEventListener("touchmove", (e) => {
                if (pressTimer === null || !e.touches || e.touches.length !== 1) {
                    cancelLongPress();
                    return;
                }
                const dx = e.touches[0].clientX - pressStartX;
                const dy = e.touches[0].clientY - pressStartY;
                if ((dx * dx + dy * dy) > 100) {
                    cancelLongPress();
                }
            }, { passive: true, capture: true });

            document.addEventListener("touchend", cancelLongPress, { passive: true, capture: true });
            document.addEventListener("touchcancel", cancelLongPress, { passive: true, capture: true });

            // 3. Touch hover helper for desktop message action bar
            let lastHoveredMessage = null;

            function clearTouchHover() {
                if (lastHoveredMessage) {
                    lastHoveredMessage.classList.remove("lander-touch-hovered");
                    try {
                        lastHoveredMessage.dispatchEvent(new MouseEvent("mouseleave", { bubbles: false }));
                    } catch (_) {}
                    lastHoveredMessage = null;
                }
            }

            document.addEventListener("touchend", (e) => {
                if (suppressNextClick) return;
                const target = e.target;
                if (!target || !(target instanceof Element)) return;
                // v10.24 TOUCH-TO-OPEN SUBMENU FIX:
                // Discord desktop menus like "Dispositivo de entrada >" & "Perfil de entrada >" open their
                // nested submenu on mouseenter/mouseover. On iOS touch, synthesize hover events on tap!
                const menuItemEl = target.closest("[role='menuitem'], [role='menuitemradio'], [role='menuitemcheckbox']");
                if (menuItemEl && menuItemEl.closest("[role='menu']")) {
                    const hasSubmenu = menuItemEl.getAttribute("aria-haspopup") === "menu"
                        || menuItemEl.hasAttribute("aria-expanded")
                        || Boolean(menuItemEl.querySelector("[class*='caret_'], [class*='submenu'], svg path[d*='10.7'], svg[class*='icon_']"))
                        || /dispositivo de entrada|dispositivo de salida|perfil de entrada|input device|output device|input profile/i.test(menuItemEl.textContent || "");
                    if (hasSubmenu) {
                        const touch = (e.changedTouches && e.changedTouches[0]) || null;
                        const init = {
                            bubbles: true,
                            cancelable: true,
                            view: window,
                            clientX: touch ? touch.clientX : 0,
                            clientY: touch ? touch.clientY : 0
                        };
                        try {
                            menuItemEl.dispatchEvent(new PointerEvent("pointerover", { ...init, pointerType: "mouse" }));
                            menuItemEl.dispatchEvent(new PointerEvent("pointerenter", { ...init, bubbles: false, pointerType: "mouse" }));
                            menuItemEl.dispatchEvent(new MouseEvent("mouseover", init));
                            menuItemEl.dispatchEvent(new MouseEvent("mouseenter", { ...init, bubbles: false }));
                            menuItemEl.dispatchEvent(new MouseEvent("mousemove", init));
                        } catch (_) {}
                    }
                    // Also handle selecting a microphone item inside the opened submenu!
                    const txt = (menuItemEl.textContent || "").trim();
                    if (txt && menuItemEl.getAttribute("role") === "menuitemradio") {
                        const menuEl = menuItemEl.closest("[role='menu']");
                        const menuId = (menuEl && (menuEl.id || menuEl.getAttribute("aria-label") || "")) || "";
                        if (/input|entrada|mic|audio/i.test(menuId) || /yeti|iphone|bluetooth|hfp|airpods|shakaz|micrófono|microphone/i.test(txt)) {
                            try {
                                if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.discordNative) {
                                    window.webkit.messageHandlers.discordNative.postMessage({ type: "audioDeviceSelect", inputHint: txt });
                                }
                            } catch (_) {}
                        }
                    }
                    return;
                }
                // v12.3 SAFE POPOUT VIEWPORT CLAMP:
                // ONLY clamp anchored floating popouts/menus (NEVER full-viewport Settings / Profile [role='dialog'] layers,
                // which use inset:0 + flex centering — touching top/bottom on those cropped Settings & Profile modals!).
                // v12.13: skip entirely for channel-list taps (switching channels) and coalesce rapid taps.
                const isChannelListTap = Boolean(target.closest("[data-list-item-id^='channels___'], [data-list-item-id^='private-channels'], [data-list-item-id^='guildsnav']"));
                if (window.__landerPopoutClampTimer) { clearTimeout(window.__landerPopoutClampTimer); window.__landerPopoutClampTimer = 0; }
                if (!isChannelListTap) window.__landerPopoutClampTimer = setTimeout(() => {
                    window.__landerPopoutClampTimer = 0;
                    try {
                        const vh = (window.__landerVirtualHeight > 180) ? window.__landerVirtualHeight : (window.innerHeight || 600);
                        const vw = (window.__landerVirtualWidth > 180) ? window.__landerVirtualWidth : (window.innerWidth || 1000);
                        const layers = document.querySelectorAll("#app-mount [class*='layerContainer_'] > [class*='layer_']");
                        for (const ly of layers) {
                            // Never mutate modal/dialog/settings/backdrop layers!
                            if (ly.querySelector("[role='dialog'], [class*='standardSidebarView_'], [class*='modal_'], [class*='modalRoot_'], [class*='userProfileModalOuter_'], [class*='backdrop_']")) {
                                continue;
                            }
                            const pop = ly.querySelector("[class*='accountProfilePopoutWrapper_'], [class*='userPopoutOuter_'], [role='menu']");
                            if (!pop) continue;
                            const r = ly.getBoundingClientRect();
                            if (!r || r.height < 40 || r.width >= vw * 0.72) continue;
                            if (r.height > vh - 16) {
                                pop.style.maxHeight = Math.max(220, Math.floor(vh - 16)) + "px";
                                pop.style.overflowY = "auto";
                                pop.style.webkitOverflowScrolling = "touch";
                                ly.style.top = "8px";
                                ly.style.bottom = "auto";
                            } else if (r.bottom > vh - 8) {
                                const curTop = parseFloat(getComputedStyle(ly).top);
                                const shift = r.bottom - (vh - 8);
                                if (Number.isFinite(curTop)) {
                                    ly.style.top = Math.max(8, Math.round(curTop - shift)) + "px";
                                    ly.style.bottom = "auto";
                                } else {
                                    ly.style.bottom = "8px";
                                }
                            }
                            if (r.right > vw - 8) {
                                const curLeft = parseFloat(getComputedStyle(ly).left);
                                if (Number.isFinite(curLeft)) {
                                    ly.style.left = Math.max(8, Math.round(curLeft - (r.right - (vw - 8)))) + "px";
                                }
                            }
                        }
                    } catch (_) {}
                }, 120);
                if (target.closest("[class*='buttonContainer_'], [class*='buttons_'], [role='menu'], [role='dialog']")) {
                    return;
                }
                const messageEl = target.closest("[id^='chat-messages-'], [role='article']");
                if (!messageEl) {
                    clearTouchHover();
                    return;
                }
                if (lastHoveredMessage === messageEl) return;

                clearTouchHover();
                lastHoveredMessage = messageEl;
                messageEl.classList.add("lander-touch-hovered");

                const touch = (e.changedTouches && e.changedTouches[0]) || null;
                const init = {
                    bubbles: true,
                    cancelable: true,
                    view: window,
                    clientX: touch ? touch.clientX : 0,
                    clientY: touch ? touch.clientY : 0
                };
                try {
                    messageEl.dispatchEvent(new MouseEvent("mouseenter", { ...init, bubbles: false }));
                    messageEl.dispatchEvent(new MouseEvent("mouseover", init));
                    messageEl.dispatchEvent(new MouseEvent("mousemove", init));
                } catch (_) {}
            }, { passive: true });

            // 4. Single-shot #app-mount MutationObserver for instant splash dismiss
            let appReadySent = false;
            let appReadyObserver = null;

            function checkAndNotifyAppReady() {
                if (appReadySent) return true;
                const mount = document.getElementById("app-mount");
                if (mount && mount.childElementCount > 0) {
                    appReadySent = true;
                    if (appReadyObserver) {
                        try { appReadyObserver.disconnect(); } catch (_) {}
                        appReadyObserver = null;
                    }
                    postNative({ type: "appReady" });
                    return true;
                }
                return false;
            }

            function attachAppReadyDetector() {
                if (checkAndNotifyAppReady()) return;
                const mount = document.getElementById("app-mount");
                const target = mount || document.body || document.documentElement || document;
                if (!target || typeof MutationObserver === "undefined") return;

                if (appReadyObserver) {
                    try { appReadyObserver.disconnect(); } catch (_) {}
                }
                appReadyObserver = new MutationObserver(() => {
                    checkAndNotifyAppReady();
                });
                try {
                    appReadyObserver.observe(target, {
                        childList: true,
                        subtree: target !== mount
                    });
                } catch (_) {}
            }

            // 5. Belt-and-suspenders guard for corrupt-install banners (article 115004307527 / 360045138571)
            function hideCorruptInstallBanner() {
                try {
                    const links = document.querySelectorAll(
                        "a[href*='115004307527'], a[href*='360045138571'], a[href*='corrupt']"
                    );
                    for (const link of links) {
                        let node = link;
                        for (let depth = 0; depth < 6 && node && node.parentElement; depth++) {
                            const cls = typeof node.className === "string" ? node.className.toLowerCase() : "";
                            if (
                                cls.includes("notice") ||
                                cls.includes("banner") ||
                                cls.includes("status") ||
                                node.getAttribute("role") === "alert"
                            ) {
                                node.style.setProperty("display", "none", "important");
                                break;
                            }
                            node = node.parentElement;
                        }
                    }
                } catch (_) {}
            }

            // 6. v12.12 ZERO-CLIP KEYBOARD LOCK: prevent iOS keyboard focus/animation from scrolling or cutting the bottom of the PC monitor viewport
            let keyboardScrollLockTimers = [];
            function lockViewportScrollIfDesktopFit() {
                try {
                    if (window.__landerAllowScroll) return;
                    if (window.scrollX !== 0 || window.scrollY !== 0) {
                        window.scrollTo(0, 0);
                    }
                    const de = document.documentElement;
                    if (de && (de.scrollTop !== 0 || de.scrollLeft !== 0)) {
                        de.scrollTop = 0;
                        de.scrollLeft = 0;
                    }
                    const bd = document.body;
                    if (bd && (bd.scrollTop !== 0 || bd.scrollLeft !== 0)) {
                        bd.scrollTop = 0;
                        bd.scrollLeft = 0;
                    }
                    const mt = document.getElementById("app-mount");
                    if (mt && (mt.scrollTop !== 0 || mt.scrollLeft !== 0)) {
                        mt.scrollTop = 0;
                        mt.scrollLeft = 0;
                    }
                } catch (_) {}
            }
            window.__landerLockViewportScroll = lockViewportScrollIfDesktopFit;

            function scheduleKeyboardScrollLockBurst() {
                lockViewportScrollIfDesktopFit();
                for (let i = 0; i < keyboardScrollLockTimers.length; i++) {
                    clearTimeout(keyboardScrollLockTimers[i]);
                }
                keyboardScrollLockTimers.length = 0;
                keyboardScrollLockTimers.push(setTimeout(lockViewportScrollIfDesktopFit, 60));
                keyboardScrollLockTimers.push(setTimeout(lockViewportScrollIfDesktopFit, 180));
                keyboardScrollLockTimers.push(setTimeout(lockViewportScrollIfDesktopFit, 420));
            }

            let kbRafLockPending = false;
            function lockViewportOnNextFrame() {
                if (kbRafLockPending || window.__landerAllowScroll) return;
                kbRafLockPending = true;
                requestAnimationFrame(() => {
                    kbRafLockPending = false;
                    lockViewportScrollIfDesktopFit();
                });
            }

            document.addEventListener("focusin", scheduleKeyboardScrollLockBurst, true);
            document.addEventListener("focusout", scheduleKeyboardScrollLockBurst, true);
            document.addEventListener("input", lockViewportOnNextFrame, true);
            document.addEventListener("selectionchange", lockViewportOnNextFrame, true);
            if (window.visualViewport && typeof window.visualViewport.addEventListener === "function") {
                const onVisualViewportShift = () => {
                    if (window.__landerAllowScroll) return;
                    lockViewportScrollIfDesktopFit();
                    requestAnimationFrame(lockViewportScrollIfDesktopFit);
                };
                window.visualViewport.addEventListener("scroll", onVisualViewportShift, { passive: true });
                window.visualViewport.addEventListener("resize", onVisualViewportShift, { passive: true });
            }

            // v12.23 Safe tap-outside keyboard dismissal on iOS:
            // NEVER treat [role='combobox'], <select>, checkboxes, radios, or sliders as text keyboards,
            // and NEVER blur before React's click fires on [role='option'] / [role='listbox'] / [role='switch']!
            try {
                let kbTapX = 0, kbTapY = 0;
                const isTextKeyboardNode = (n) => {
                    if (!n || n.nodeType !== 1) return false;
                    if (n.closest && n.closest("textarea, [contenteditable='true'], [role='textbox'], [role='searchbox'], input:not([type='checkbox']):not([type='radio']):not([type='range']):not([type='button']):not([type='submit']):not([type='reset']):not([type='file']):not([type='color']):not([type='hidden'])")) {
                        return true;
                    }
                    return false;
                };
                const isInteractiveControlNode = (n) => {
                    if (!n || n.nodeType !== 1) return false;
                    if (n.closest && n.closest("button, [role='button'], [role='option'], [role='listbox'], [role='menu'], [role='menuitem'], [role='menuitemradio'], [role='menuitemcheckbox'], [role='combobox'], [role='switch'], [role='checkbox'], [role='radio'], [role='slider'], [role='tab'], label, a, [class*='popout'], [class*='select'], [class*='emoji'], [class*='attachButton'], [class*='submitButton']")) {
                        return true;
                    }
                    return false;
                };
                document.addEventListener("touchstart", (e) => {
                    const t = e.touches && e.touches[0];
                    if (t) { kbTapX = t.clientX; kbTapY = t.clientY; }
                }, { capture: true, passive: true });
                document.addEventListener("touchend", (e) => {
                    try {
                        const ae = document.activeElement;
                        if (!ae || !isTextKeyboardNode(ae)) return;
                        const t = e.changedTouches && e.changedTouches[0];
                        if (t && (Math.abs(t.clientX - kbTapX) > 12 || Math.abs(t.clientY - kbTapY) > 12)) return;
                        const target = e.target;
                        if (isTextKeyboardNode(target) || isInteractiveControlNode(target)) return;
                        if (typeof ae.blur === "function") ae.blur();
                    } catch (_) {}
                }, { capture: true, passive: true });
            } catch (_) {}

            // v12.28 ZERO-FREEZE Hybrid-Mode Modal/Popout un-cropper & incremental async CSSStyleSheet vh rewriter!
            // Eliminates the 24s freeze when opening Settings / Channel Status on 4 GB RAM iPhones:
            // - WeakSet tracks scanned stylesheets so opening Settings NEVER re-scans 45,000 existing CSS rules!
            // - Newly loaded stylesheets are processed in 3ms async chunks (zero main-thread jank).
            // - Modal/popout fixer runs at most once per animation frame with ZERO 160-element getComputedStyle storms!
            try {
                const fixHybridModalOrPopout = (rootNode) => {
                    try {
                        const vw = Number(window.__landerVirtualWidth || 0);
                        const vh = Number(window.__landerVirtualHeight || 0);
                        const sc = Number(window.__landerCssScale || 1.0);
                        if (!(vw > 0 && vh > 0 && sc < 0.99)) return;
                        if (!rootNode || rootNode.nodeType !== 1 || !rootNode.isConnected) return;

                        const dialogs = [];
                        if (rootNode.matches && rootNode.matches("[role='dialog'], [class*='modalRoot_']")) dialogs.push(rootNode);
                        if (rootNode.querySelectorAll) {
                            const found = rootNode.querySelectorAll("[role='dialog'], [class*='modalRoot_']");
                            for (let di = 0; di < found.length && di < 4; di++) dialogs.push(found[di]);
                        }
                        for (const dlg of dialogs) {
                            const ch = dlg.clientHeight || 0;
                            const cw = dlg.clientWidth || 0;
                            if (ch <= 80) continue;
                            const hasSettingsNav = Boolean(dlg.querySelector("nav, [role='tablist'], [class*='sidebarRegion'], [class*='sidebar_']"));
                            if (hasSettingsNav && ch < vh * 0.72) {
                                const targetH = Math.round(Math.min(860, vh - 56));
                                const targetW = Math.round(Math.min(1140, vw - 56));
                                dlg.style.setProperty("height", targetH + "px", "important");
                                dlg.style.setProperty("max-height", Math.round(vh - 36) + "px", "important");
                                if (cw < targetW * 0.85) {
                                    dlg.style.setProperty("width", targetW + "px", "important");
                                    dlg.style.setProperty("max-width", Math.round(vw - 36) + "px", "important");
                                }
                            } else if (ch < vh * 0.65 && dlg.scrollHeight > ch + 28) {
                                dlg.style.setProperty("max-height", Math.round(vh - 48) + "px", "important");
                                const sh = dlg.scrollHeight;
                                if (sh > ch + 28) {
                                    dlg.style.setProperty("height", Math.round(Math.min(sh + 24, vh - 56)) + "px", "important");
                                }
                            }
                        }

                        const pops = [];
                        if (rootNode.matches && rootNode.matches("[class*='accountProfilePopoutWrapper_'], [class*='userPopoutOuter_'], [class*='userProfileOuter_']")) pops.push(rootNode);
                        if (rootNode.querySelectorAll) {
                            const foundP = rootNode.querySelectorAll("[class*='accountProfilePopoutWrapper_'], [class*='userPopoutOuter_'], [class*='userProfileOuter_']");
                            for (let pi = 0; pi < foundP.length && pi < 3; pi++) pops.push(foundP[pi]);
                        }
                        for (const pop of pops) {
                            pop.style.setProperty("max-height", Math.round(vh - 24) + "px", "important");
                            const scrollers = pop.querySelectorAll("[class*='scroller'], [class*='body'], [class*='inner']");
                            const limit = Math.min(scrollers.length, 8);
                            for (let ki = 0; ki < limit; ki++) {
                                const kEl = scrollers[ki];
                                const curMax = kEl.style.maxHeight;
                                if (!curMax || curMax.indexOf("px") === -1) {
                                    kEl.style.setProperty("max-height", Math.round(vh - 40) + "px", "important");
                                }
                            }
                        }
                    } catch (_) {}
                };

                let scannedHybridSheets = typeof WeakSet !== "undefined" ? new WeakSet() : null;
                let hybridVhRulesBuffer = [];
                let hybridVhScanQueue = [];
                let hybridVhScanTimer = null;
                let hybridVhActive = false;

                const flushHybridVhSheetQueue = () => {
                    hybridVhScanTimer = null;
                    if (!hybridVhActive || !hybridVhScanQueue.length) return;
                    const vhRx = /([0-9]+(?:\.[0-9]+)?)(?:d|s|l)?vh\b/gi;
                    const replaceVh = (val) => val.replace(vhRx, (_, num) => "calc(var(--lander-vh, 100vh) * " + (parseFloat(num) / 100).toFixed(4) + ")");
                    const props = ["height", "max-height", "min-height"];
                    const t0 = performance.now();
                    let appended = false;

                    while (hybridVhScanQueue.length > 0 && (performance.now() - t0) < 3.5) {
                        const job = hybridVhScanQueue[0];
                        const rules = job.rules;
                        const len = rules.length;
                        let ri = job.idx;
                        const batchEnd = Math.min(len, ri + 450);
                        for (; ri < batchEnd; ri++) {
                            const r = rules[ri];
                            if (!r || r.type !== 1 || !r.style || !r.selectorText) continue;
                            const decls = [];
                            for (let pi = 0; pi < props.length; pi++) {
                                const p = props[pi];
                                const v = r.style.getPropertyValue(p);
                                if (v && v.indexOf("vh") !== -1 && /vh\b/i.test(v)) {
                                    decls.push(p + ":" + replaceVh(v) + " !important");
                                }
                            }
                            if (decls.length > 0) {
                                hybridVhRulesBuffer.push(r.selectorText + "{" + decls.join(";") + "}");
                                appended = true;
                            }
                        }
                        job.idx = ri;
                        if (ri >= len) {
                            hybridVhScanQueue.shift();
                        }
                    }

                    if (appended) {
                        const headOrRoot = document.head || document.documentElement;
                        if (headOrRoot) {
                            let st = document.getElementById("lander-hybrid-vh-fix");
                            if (!st) {
                                st = document.createElement("style");
                                st.id = "lander-hybrid-vh-fix";
                                headOrRoot.appendChild(st);
                            }
                            st.textContent = hybridVhRulesBuffer.join("\n");
                        }
                    }

                    if (hybridVhScanQueue.length > 0) {
                        hybridVhScanTimer = setTimeout(flushHybridVhSheetQueue, 16);
                    }
                };

                window.__landerPatchHybridVhSheets = (enableHybrid) => {
                    try {
                        const headOrRoot = document.head || document.documentElement;
                        if (!headOrRoot) return;
                        let st = document.getElementById("lander-hybrid-vh-fix");
                        if (!enableHybrid) {
                            hybridVhActive = false;
                            hybridVhScanQueue = [];
                            hybridVhRulesBuffer = [];
                            scannedHybridSheets = typeof WeakSet !== "undefined" ? new WeakSet() : null;
                            if (hybridVhScanTimer) { clearTimeout(hybridVhScanTimer); hybridVhScanTimer = null; }
                            if (st) st.textContent = "";
                            return;
                        }
                        hybridVhActive = true;
                        const sheets = document.styleSheets;
                        if (!sheets) return;
                        for (let si = 0; si < sheets.length; si++) {
                            const ss = sheets[si];
                            if (!ss || (ss.ownerNode && (ss.ownerNode.id === "lander-zoom-sheet" || ss.ownerNode.id === "lander-hybrid-vh-fix"))) continue;
                            if (scannedHybridSheets && scannedHybridSheets.has(ss)) continue;
                            let rules = null;
                            try { rules = ss.cssRules; } catch (_) { continue; }
                            if (!rules || !rules.length) continue;
                            if (scannedHybridSheets) scannedHybridSheets.add(ss);
                            hybridVhScanQueue.push({ rules: rules, idx: 0 });
                        }
                        if (hybridVhScanQueue.length > 0 && !hybridVhScanTimer) {
                            hybridVhScanTimer = setTimeout(flushHybridVhSheetQueue, 16);
                        }
                    } catch (_) {}
                };

                window.__landerFixHybridOverlays = () => {
                    try {
                        const sc = Number(window.__landerCssScale || 1.0);
                        window.__landerPatchHybridVhSheets(sc < 0.99);
                        if (sc >= 0.99) return;
                        const containers = document.querySelectorAll("#app-mount [class*='layerContainer_']");
                        containers.forEach((c) => {
                            for (let i = 0; i < c.children.length; i++) {
                                fixHybridModalOrPopout(c.children[i]);
                            }
                        });
                    } catch (_) {}
                };

                const pendingLayerNodes = new Set();
                let layerFixRaf = 0;
                const scheduleLayerFix = (node) => {
                    if (!node || node.nodeType !== 1) return;
                    const sc = Number(window.__landerCssScale || 1.0);
                    if (sc >= 0.99) return;
                    pendingLayerNodes.add(node);
                    if (!layerFixRaf) {
                        layerFixRaf = requestAnimationFrame(() => {
                            layerFixRaf = 0;
                            const batch = Array.from(pendingLayerNodes);
                            pendingLayerNodes.clear();
                            for (let i = 0; i < batch.length; i++) {
                                fixHybridModalOrPopout(batch[i]);
                            }
                            if (hybridVhActive) window.__landerPatchHybridVhSheets(true);
                        });
                    }
                };

                const bindLayerObservers = () => {
                    try {
                        const containers = document.querySelectorAll("#app-mount [class*='layerContainer_']");
                        containers.forEach((c) => {
                            if (c.__landerHybridObs) return;
                            c.__landerHybridObs = true;
                            const obs = new MutationObserver((muts) => {
                                for (let mi = 0; mi < muts.length; mi++) {
                                    const added = muts[mi].addedNodes;
                                    if (!added || !added.length) continue;
                                    for (let ai = 0; ai < added.length; ai++) {
                                        scheduleLayerFix(added[ai]);
                                    }
                                }
                            });
                            obs.observe(c, { childList: true });
                        });
                    } catch (_) {}
                };
                setTimeout(bindLayerObservers, 1400);
                setInterval(bindLayerObservers, 8000);
            } catch (_) {}

            // Prevent Element.scrollIntoView from pushing html/body upward when focusing channel/message inputs
            try {
                const origScrollIntoView = Element.prototype.scrollIntoView;
                if (typeof origScrollIntoView === "function") {
                    Element.prototype.scrollIntoView = function () {
                        const res = origScrollIntoView.apply(this, arguments);
                        lockViewportScrollIfDesktopFit();
                        return res;
                    };
                }
            } catch (_) {}

            window.addEventListener("scroll", lockViewportScrollIfDesktopFit, { passive: true });
            if (window.visualViewport) {
                window.visualViewport.addEventListener("resize", scheduleKeyboardScrollLockBurst);
                window.visualViewport.addEventListener("scroll", lockViewportScrollIfDesktopFit);
            }

            function enforceNoZoomViewport() {
                try {
                    const head = document.head || document.documentElement;
                    if (!head) return;
                    let meta = document.querySelector('meta[name="viewport"]');
                    if (!meta) {
                        meta = document.createElement("meta");
                        meta.setAttribute("name", "viewport");
                        head.appendChild(meta);
                    }
                    const desired = "width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no, viewport-fit=cover";
                    if (meta.getAttribute("content") !== desired) {
                        meta.setAttribute("content", desired);
                    }
                } catch (_) {}
            }

            try {
                document.addEventListener("gesturestart", (e) => { e.preventDefault(); }, { passive: false });
                document.addEventListener("gesturechange", (e) => { e.preventDefault(); }, { passive: false });
                document.addEventListener("gestureend", (e) => { e.preventDefault(); }, { passive: false });
            } catch (_) {}

            // Virtual Desktop Viewport Shim (v10.12 Hybrid Zero-Crash 1080p/2K/3K/4K/5K!)
            // Keeps physical WKWebView bounds <= 1.15M pt² (~40 MB VRAM) while scaling <html> cleanly
            // AND inversely compensating getBoundingClientRect() + clientX/clientY + root clientWidth/Height
            // so popups, profiles, dropdowns, sliders, Settings & Voice Stage align 100% pixel-exact!
            try {
                if (!window.__landerVirtualViewportPatched) {
                    window.__landerVirtualViewportPatched = true;
                    window.__landerCssScale = window.__landerCssScale || 1.0;
                    window.__landerCssScaleX = window.__landerCssScaleX || window.__landerCssScale;
                    window.__landerCssScaleY = window.__landerCssScaleY || window.__landerCssScale;
                    const origInnerW = Object.getOwnPropertyDescriptor(window, "innerWidth");
                    const origInnerH = Object.getOwnPropertyDescriptor(window, "innerHeight");
                    const origOuterW = Object.getOwnPropertyDescriptor(window, "outerWidth");
                    const origOuterH = Object.getOwnPropertyDescriptor(window, "outerHeight");
                    const getPhysicalW = () => (origInnerW && origInnerW.get ? origInnerW.get.call(window) : 1280);
                    const getPhysicalH = () => (origInnerH && origInnerH.get ? origInnerH.get.call(window) : 720);
                    Object.defineProperty(window, "innerWidth", {
                        configurable: true,
                        get() { return window.__landerVirtualWidth || getPhysicalW(); }
                    });
                    Object.defineProperty(window, "innerHeight", {
                        configurable: true,
                        get() { return window.__landerVirtualHeight || getPhysicalH(); }
                    });
                    Object.defineProperty(window, "outerWidth", {
                        configurable: true,
                        get() { return window.__landerVirtualWidth || (origOuterW && origOuterW.get ? origOuterW.get.call(window) : getPhysicalW()); }
                    });
                    Object.defineProperty(window, "outerHeight", {
                        configurable: true,
                        get() { return window.__landerVirtualHeight || (origOuterH && origOuterH.get ? origOuterH.get.call(window) : getPhysicalH()); }
                    });

                    // Match document.documentElement.clientWidth / clientHeight to virtual resolution
                    // so Floating-UI / Popper NEVER clamps right-side popups to physical bounds at 3K/4K/5K!
                    try {
                        const origCW = Object.getOwnPropertyDescriptor(Element.prototype, "clientWidth");
                        const origCH = Object.getOwnPropertyDescriptor(Element.prototype, "clientHeight");
                        if (origCW && origCW.get) {
                            Object.defineProperty(document.documentElement, "clientWidth", {
                                configurable: true,
                                get() {
                                    if (window.__landerVirtualWidth > 0) {
                                        return Math.round(window.__landerVirtualWidth);
                                    }
                                    return origCW.get.call(this);
                                }
                            });
                        }
                        if (origCH && origCH.get) {
                            Object.defineProperty(document.documentElement, "clientHeight", {
                                configurable: true,
                                get() {
                                    if (window.__landerVirtualHeight > 0) {
                                        return Math.round(window.__landerVirtualHeight);
                                    }
                                    return origCH.get.call(this);
                                }
                            });
                        }
                    } catch (_) {}

                    // v12.3 ZERO-CLOSURE ScaledRect with independent X/Y unscaling (pixel-exact even with non-uniform zoom!)
                    function ScaledRect(x, y, w, h) {
                        this.x = x;
                        this.y = y;
                        this.width = w;
                        this.height = h;
                        this.top = y;
                        this.left = x;
                        this.right = x + w;
                        this.bottom = y + h;
                    }
                    ScaledRect.prototype.toJSON = function () {
                        return { x: this.x, y: this.y, width: this.width, height: this.height, top: this.top, left: this.left, right: this.right, bottom: this.bottom };
                    };
                    const getSX = () => {
                        const sx = window.__landerCssScaleX;
                        return (typeof sx === "number" && sx > 0.05 && sx < 0.999) ? sx : ((typeof window.__landerCssScale === "number" && window.__landerCssScale > 0.05 && window.__landerCssScale < 0.999) ? window.__landerCssScale : 1.0);
                    };
                    const getSY = () => {
                        const sy = window.__landerCssScaleY;
                        return (typeof sy === "number" && sy > 0.05 && sy < 0.999) ? sy : ((typeof window.__landerCssScale === "number" && window.__landerCssScale > 0.05 && window.__landerCssScale < 0.999) ? window.__landerCssScale : 1.0);
                    };
                    const scaleRect = (r, sx, sy) => {
                        const invX = 1.0 / sx;
                        const invY = 1.0 / sy;
                        return new ScaledRect((r.left || 0) * invX, (r.top || 0) * invY, (r.width || 0) * invX, (r.height || 0) * invY);
                    };
                    try {
                        const origElBCR = Element.prototype.getBoundingClientRect;
                        if (typeof origElBCR === "function") {
                            Element.prototype.getBoundingClientRect = function () {
                                const r = origElBCR.call(this);
                                if (!window.__landerNeedsRectScale || !r) return r;
                                const sx = getSX();
                                const sy = getSY();
                                if (sx < 0.999 || sy < 0.999) {
                                    return scaleRect(r, sx, sy);
                                }
                                return r;
                            };
                        }
                        if (typeof Range !== "undefined" && Range.prototype && typeof Range.prototype.getBoundingClientRect === "function") {
                            const origRangeBCR = Range.prototype.getBoundingClientRect;
                            Range.prototype.getBoundingClientRect = function () {
                                const r = origRangeBCR.call(this);
                                if (!window.__landerNeedsRectScale || !r) return r;
                                const sx = getSX();
                                const sy = getSY();
                                if (sx < 0.999 || sy < 0.999) {
                                    return scaleRect(r, sx, sy);
                                }
                                return r;
                            };
                        }
                    } catch (_) {}

                    // Map virtual coordinates back to physical WKWebView coordinates for hit-testing
                    try {
                        if (typeof Document !== "undefined" && Document.prototype) {
                            const origElFromPt = Document.prototype.elementFromPoint;
                            if (typeof origElFromPt === "function") {
                                Document.prototype.elementFromPoint = function (x, y) {
                                    const sx = getSX();
                                    const sy = getSY();
                                    if ((sx < 0.999 || sy < 0.999) && typeof x === "number" && typeof y === "number") {
                                        return origElFromPt.call(this, x * sx, y * sy);
                                    }
                                    return origElFromPt.call(this, x, y);
                                };
                            }
                            const origElsFromPt = Document.prototype.elementsFromPoint;
                            if (typeof origElsFromPt === "function") {
                                Document.prototype.elementsFromPoint = function (x, y) {
                                    const sx = getSX();
                                    const sy = getSY();
                                    if ((sx < 0.999 || sy < 0.999) && typeof x === "number" && typeof y === "number") {
                                        return origElsFromPt.call(this, x * sx, y * sy);
                                    }
                                    return origElsFromPt.call(this, x, y);
                                };
                            }
                        }
                    } catch (_) {}

                    // Match visualViewport.width/height to virtual desktop dimensions so tooltips & popouts never clamp to 55%
                    try {
                        if (typeof VisualViewport !== "undefined" && VisualViewport.prototype) {
                            const origVVW = Object.getOwnPropertyDescriptor(VisualViewport.prototype, "width");
                            const origVVH = Object.getOwnPropertyDescriptor(VisualViewport.prototype, "height");
                            if (origVVW && origVVW.get && origVVW.configurable !== false) {
                                Object.defineProperty(VisualViewport.prototype, "width", {
                                    configurable: true,
                                    get() {
                                        if (window.__landerVirtualWidth > 180) return window.__landerVirtualWidth;
                                        return origVVW.get.call(this);
                                    }
                                });
                            }
                            if (origVVH && origVVH.get && origVVH.configurable !== false) {
                                Object.defineProperty(VisualViewport.prototype, "height", {
                                    configurable: true,
                                    get() {
                                        if (window.__landerVirtualHeight > 180) return window.__landerVirtualHeight;
                                        return origVVH.get.call(this);
                                    }
                                });
                            }
                        }
                    } catch (_) {}

                    // Inverse scale MouseEvent/PointerEvent & Touch clientX/clientY/pageX/pageY so sliders & context menus track finger 1:1
                    try {
                        const wrapCoordProp = (proto, prop, isY) => {
                            if (!proto) return;
                            const desc = Object.getOwnPropertyDescriptor(proto, prop);
                            if (!desc || !desc.get || desc.configurable === false) return;
                            Object.defineProperty(proto, prop, {
                                configurable: true,
                                get() {
                                    const v = desc.get.call(this);
                                    const s = isY ? getSY() : getSX();
                                    if (s < 0.999 && typeof v === "number") {
                                        return v / s;
                                    }
                                    return v;
                                }
                            });
                        };
                        wrapCoordProp(MouseEvent.prototype, "clientX", false);
                        wrapCoordProp(MouseEvent.prototype, "clientY", true);
                        wrapCoordProp(MouseEvent.prototype, "pageX", false);
                        wrapCoordProp(MouseEvent.prototype, "pageY", true);
                        if (typeof Touch !== "undefined" && Touch.prototype) {
                            wrapCoordProp(Touch.prototype, "clientX", false);
                            wrapCoordProp(Touch.prototype, "clientY", true);
                            wrapCoordProp(Touch.prototype, "pageX", false);
                            wrapCoordProp(Touch.prototype, "pageY", true);
                        }
                    } catch (_) {}

                    // v10.18 WEBKIT-SAFE window.matchMedia PATCH (ZERO React "Vaya, qué incómodo" crash!):
                    // NEVER use Object.create(mql) — Safari/WebKit throws TypeError on MediaQueryList.addEventListener!
                    // Instead return a pure JS MediaQueryList-compatible wrapper with live change notifications.
                    try {
                        const origMatchMedia = window.matchMedia && window.matchMedia.bind(window);
                        if (typeof origMatchMedia === "function" && !window.__landerMatchMediaPatched) {
                            window.__landerMatchMediaPatched = true;
                            const trackedMqlEntries = new Set();
                            window.__landerNotifyMatchMediaChange = function () {
                                for (const entry of Array.from(trackedMqlEntries)) {
                                    try {
                                        if (entry.listeners.size === 0 && typeof entry.wrapper.onchange !== "function") {
                                            trackedMqlEntries.delete(entry);
                                            continue;
                                        }
                                        const nextMatches = entry.evaluate();
                                        if (nextMatches !== entry.lastMatches) {
                                            entry.lastMatches = nextMatches;
                                            const ev = { type: "change", matches: nextMatches, media: entry.media, target: entry.wrapper, currentTarget: entry.wrapper };
                                            if (typeof entry.wrapper.onchange === "function") {
                                                try { entry.wrapper.onchange.call(entry.wrapper, ev); } catch (_) {}
                                            }
                                            entry.listeners.forEach((fn) => {
                                                try {
                                                    if (typeof fn === "function") fn.call(entry.wrapper, ev);
                                                    else if (fn && typeof fn.handleEvent === "function") fn.handleEvent(ev);
                                                } catch (_) {}
                                            });
                                        }
                                    } catch (_) {}
                                }
                            };
                            window.matchMedia = function (query) {
                                const mql = origMatchMedia(query);
                                try {
                                    if (typeof query === "string") {
                                        const mDim = query.match(/^\s*\(\s*(min|max)-(width|height)\s*:\s*([0-9.]+)px\s*\)\s*$/i);
                                        if (mDim) {
                                            const bound = mDim[1].toLowerCase();
                                            const axis = mDim[2].toLowerCase();
                                            const px = parseFloat(mDim[3]);
                                            if (Number.isFinite(px)) {
                                                const evaluate = () => {
                                                    const v = axis === "width"
                                                        ? (window.__landerVirtualWidth > 180 ? window.__landerVirtualWidth : window.innerWidth)
                                                        : (window.__landerVirtualHeight > 180 ? window.__landerVirtualHeight : window.innerHeight);
                                                    if (typeof v === "number" && v > 0) {
                                                        return bound === "max" ? (v <= px) : (v >= px);
                                                    }
                                                    return Boolean(mql && mql.matches);
                                                };
                                                const listeners = new Set();
                                                const entry = {
                                                    media: query,
                                                    evaluate,
                                                    lastMatches: evaluate(),
                                                    listeners,
                                                    wrapper: null
                                                };
                                                const syncTracking = () => {
                                                    if (listeners.size > 0 || typeof wrapper.onchange === "function") {
                                                        if (!trackedMqlEntries.has(entry)) {
                                                            entry.lastMatches = evaluate();
                                                            if (trackedMqlEntries.size > 240) {
                                                                const first = trackedMqlEntries.values().next().value;
                                                                if (first) trackedMqlEntries.delete(first);
                                                            }
                                                            trackedMqlEntries.add(entry);
                                                        }
                                                    } else {
                                                        trackedMqlEntries.delete(entry);
                                                    }
                                                };
                                                const wrapper = {
                                                    get matches() { return evaluate(); },
                                                    get media() { return query; },
                                                    _onchange: null,
                                                    get onchange() { return this._onchange; },
                                                    set onchange(fn) {
                                                        this._onchange = typeof fn === "function" ? fn : null;
                                                        syncTracking();
                                                    },
                                                    addEventListener(type, fn) {
                                                        if (type === "change" && (typeof fn === "function" || (fn && typeof fn.handleEvent === "function"))) {
                                                            listeners.add(fn);
                                                            syncTracking();
                                                        }
                                                    },
                                                    removeEventListener(type, fn) {
                                                        if (type === "change") {
                                                            listeners.delete(fn);
                                                            syncTracking();
                                                        }
                                                    },
                                                    addListener(fn) {
                                                        if (typeof fn === "function") {
                                                            listeners.add(fn);
                                                            syncTracking();
                                                        }
                                                    },
                                                    removeListener(fn) {
                                                        listeners.delete(fn);
                                                        syncTracking();
                                                    },
                                                    dispatchEvent(ev) {
                                                        try {
                                                            if (typeof wrapper._onchange === "function") wrapper._onchange.call(wrapper, ev);
                                                            listeners.forEach((fn) => {
                                                                try {
                                                                    if (typeof fn === "function") fn.call(wrapper, ev);
                                                                    else if (fn && typeof fn.handleEvent === "function") fn.handleEvent(ev);
                                                                } catch (_) {}
                                                            });
                                                        } catch (_) {}
                                                        return true;
                                                    }
                                                };
                                                entry.wrapper = wrapper;
                                                return wrapper;
                                            }
                                        }
                                    }
                                } catch (_) {}
                                return mql;
                            };
                        }
                    } catch (_) {}

                    // v10.20 60 FPS IMAGE PIPELINE: O(1) LRU URL cache (500 entries) + zero DOM classList reads + lazy offscreen decode!
                    // Makes switching between big servers instant with ZERO decode stutter & saves 60-140 MB RAM (never touches /attachments/).
                    const imgUrlCache = new Map();
                    const RE_BANNER_SZ = /([?&]size=)(?:320|480|512|600|640|1024|2048|4096)\b/i;
                    const RE_AVATAR_SZ = /([?&]size=)(?:80|96|128|160|240|256|300|320|480|512|600|640|1024|2048|4096)\b/i;
                    const RE_GIF = /\.gif(\?|$)/i;
                    const RE_ANIM = /([?&]animated=)true\b/i;
                    const RE_PASS = /([?&]passthrough=)true\b/i;

                    const RE_WIDTH_Q = /([?&]width=)(\d+)\b/i;
                    const RE_HEIGHT_Q = /([?&]height=)(\d+)\b/i;
                    const RE_IMG_EXT = /\.(?:png|jpe?g|webp|gif)(?:\?|$)/i;

                    const clampMediaDims = (u, maxDim) => {
                        let out = u;
                        const wm = out.match(RE_WIDTH_Q);
                        const hm = out.match(RE_HEIGHT_Q);
                        if (wm || hm) {
                            const w = wm ? parseInt(wm[2], 10) : 0;
                            const h = hm ? parseInt(hm[2], 10) : 0;
                            const big = Math.max(w, h);
                            if (big > maxDim) {
                                const ratio = maxDim / big;
                                if (wm && w > 0) out = out.replace(RE_WIDTH_Q, "$1" + Math.max(64, Math.round(w * ratio)));
                                if (hm && h > 0) out = out.replace(RE_HEIGHT_Q, "$1" + Math.max(64, Math.round(h * ratio)));
                            }
                        } else if (out.indexOf("media.discordapp.net/attachments/") !== -1 && RE_IMG_EXT.test(out)) {
                            const sep = out.indexOf("?") !== -1 ? "&" : "?";
                            out = out + sep + "width=" + maxDim + "&format=webp";
                        }
                        return out;
                    };

                    const rewriteHiResAvatarUrl = (url) => {
                        if (typeof url !== "string" || url.length < 24) return url;
                        const isCdn = url.indexOf("cdn.discordapp.com/") !== -1;
                        const isMedia = url.indexOf("media.discordapp.net/") !== -1;
                        const isExt = url.indexOf("discordapp.net/external/") !== -1;
                        if (!isCdn && !isMedia && !isExt) return url;
                        const lowMem = Boolean(window.__landerInVCFlag || window.__landerLowMemFlag);
                        if (url.indexOf("/attachments/") !== -1 || isExt) {
                            if (!lowMem || isCdn) return url;
                            const cacheKeyA = "A1" + url;
                            const cachedA = imgUrlCache.get(cacheKeyA);
                            if (cachedA !== undefined) return cachedA;
                            let outA = clampMediaDims(url, 640);
                            outA = outA.replace(RE_ANIM, "$1false");
                            if (imgUrlCache.size >= 500) {
                                const fk = imgUrlCache.keys().next().value;
                                if (fk !== undefined) imgUrlCache.delete(fk);
                            }
                            imgUrlCache.set(cacheKeyA, outA);
                            return outA;
                        }
                        const cacheKey = (lowMem ? "1" : "0") + url;
                        const cached = imgUrlCache.get(cacheKey);
                        if (cached !== undefined) return cached;

                        let out = url;
                        if (url.indexOf("/banners/") !== -1 || url.indexOf("/guild-events/") !== -1) {
                            out = url.replace(RE_BANNER_SZ, "$1" + (lowMem ? "160" : "256"));
                            if (lowMem) {
                                out = out.replace(RE_GIF, ".webp$1").replace(RE_ANIM, "$1false");
                            }
                        } else if (
                            url.indexOf("/avatars/") !== -1 ||
                            url.indexOf("/icons/") !== -1 ||
                            url.indexOf("/emojis/") !== -1 ||
                            url.indexOf("/avatar-decoration") !== -1 ||
                            url.indexOf("/role-icons/") !== -1 ||
                            url.indexOf("/clan-badges/") !== -1 ||
                            url.indexOf("/guild-tag-badges/") !== -1 ||
                            url.indexOf("/stickers/") !== -1
                        ) {
                            const cap = lowMem ? "48" : "64";
                            out = url.replace(RE_AVATAR_SZ, "$1" + cap);
                            if (lowMem) {
                                out = out.replace(RE_GIF, ".webp$1").replace(RE_ANIM, "$1false").replace(RE_PASS, "$1false");
                            }
                        }

                        if (imgUrlCache.size >= 500) {
                            const firstKey = imgUrlCache.keys().next().value;
                            if (firstKey !== undefined) imgUrlCache.delete(firstKey);
                        }
                        imgUrlCache.set(cacheKey, out);
                        return out;
                    };
                    const rewriteSrcset = (val) => {
                        if (typeof val !== "string" || val.indexOf("discordapp.") === -1) return val;
                        return val.split(",").map((part) => {
                            const trimmed = part.trim();
                            if (!trimmed) return part;
                            const sp = trimmed.search(/\s/);
                            if (sp === -1) return rewriteHiResAvatarUrl(trimmed);
                            return rewriteHiResAvatarUrl(trimmed.slice(0, sp)) + trimmed.slice(sp);
                        }).join(", ");
                    };
                    const configureFastImg = (img) => {
                        try {
                            if (img && img.decoding !== "async" && img.decoding !== "sync") {
                                img.decoding = "async";
                            }
                            if (img && !img.getAttribute("loading")) {
                                img.loading = "lazy";
                            }
                        } catch (_) {}
                    };
                    const imgSrcDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
                    if (imgSrcDesc && imgSrcDesc.set && imgSrcDesc.get) {
                        Object.defineProperty(HTMLImageElement.prototype, "src", {
                            configurable: true,
                            get() { return imgSrcDesc.get.call(this); },
                            set(val) {
                                configureFastImg(this, val);
                                imgSrcDesc.set.call(this, rewriteHiResAvatarUrl(val));
                            }
                        });
                    }
                    const imgSrcsetDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "srcset");
                    if (imgSrcsetDesc && imgSrcsetDesc.set && imgSrcsetDesc.get) {
                        Object.defineProperty(HTMLImageElement.prototype, "srcset", {
                            configurable: true,
                            get() { return imgSrcsetDesc.get.call(this); },
                            set(val) {
                                imgSrcsetDesc.set.call(this, rewriteSrcset(val));
                            }
                        });
                    }
                    try {
                        const origImgSetAttr = HTMLImageElement.prototype.setAttribute;
                        if (typeof origImgSetAttr === "function" && !HTMLImageElement.prototype.__landerSetAttrWrapped) {
                            HTMLImageElement.prototype.__landerSetAttrWrapped = true;
                            HTMLImageElement.prototype.setAttribute = function (name, value) {
                                if (typeof name === "string") {
                                    const lower = name.toLowerCase();
                                    if (lower === "src") {
                                        configureFastImg(this, value);
                                        return origImgSetAttr.call(this, name, rewriteHiResAvatarUrl(value));
                                    }
                                    if (lower === "srcset") {
                                        return origImgSetAttr.call(this, name, rewriteSrcset(value));
                                    }
                                }
                                return origImgSetAttr.call(this, name, value);
                            };
                        }
                    } catch (_) {}

                    // v10.31 IN-VC CHAT VIDEO/GIF DECODER CAP:
                    // Opening a GIF-heavy chat while in VC can spawn 6-10 hardware VideoToolbox decoders (40-80MB each)
                    // and trigger an immediate iOS Jetsam crash. Cap silent autoplaying chat GIF <video> loops to 1 at a time in VC
                    // while NEVER touching WebRTC (srcObject), <audio>, or user-controlled videos!
                    try {
                        if (!HTMLMediaElement.prototype.__landerVcVideoCapWrapped && typeof HTMLMediaElement.prototype.play === "function") {
                            HTMLMediaElement.prototype.__landerVcVideoCapWrapped = true;
                            const origMediaPlay = HTMLMediaElement.prototype.play;
                            const activeChatGifSet = new Set();
                            HTMLMediaElement.prototype.play = function () {
                                try {
                                    const inVc = Boolean(window.__landerInVCFlag || window.__landerLowMemFlag);
                                    if (
                                        inVc &&
                                        this &&
                                        this.tagName === "VIDEO" &&
                                        !this.srcObject &&
                                        this.muted &&
                                        !this.controls &&
                                        (this.autoplay || this.loop)
                                    ) {
                                        for (const prev of Array.from(activeChatGifSet)) {
                                            if (!prev || !prev.isConnected || prev.paused || prev.ended) {
                                                activeChatGifSet.delete(prev);
                                            }
                                        }
                                        if (activeChatGifSet.size >= 1 && !activeChatGifSet.has(this)) {
                                            try { this.preload = "none"; } catch (_) {}
                                            return Promise.resolve();
                                        }
                                        activeChatGifSet.add(this);
                                    }
                                } catch (_) {}
                                return origMediaPlay.apply(this, arguments);
                            };
                        }
                    } catch (_) {}

                    // v10.31 FAST CHANNEL-SWITCH MEMORY TRIMMER (350ms + 1800ms in VC):
                    // Frees detached videos, stale blobs, and notifies Swift to trim host caches BEFORE iOS Jetsam strikes!
                    try {
                        if (!window.__landerNavTrimHooked && window.history) {
                            window.__landerNavTrimHooked = true;
                            let navFastTimer = null;
                            let navTrimTimer = null;
                            let lastSwiftNavTrimAt = 0;
                            const scheduleNavTrim = () => {
                                if (navFastTimer !== null) clearTimeout(navFastTimer);
                                if (navTrimTimer !== null) clearTimeout(navTrimTimer);
                                const inVc = Boolean(window.__landerInVCFlag || window.__landerLowMemFlag);
                                if (inVc) {
                                    navFastTimer = setTimeout(() => {
                                        navFastTimer = null;
                                        if (!document.hidden && typeof window.__landerTrimWebMemory === "function") {
                                            try { window.__landerTrimWebMemory(); } catch (_) {}
                                        }
                                        const now = Date.now();
                                        if (now - lastSwiftNavTrimAt > 4000) {
                                            lastSwiftNavTrimAt = now;
                                            try {
                                                const h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.landerAudioBridge;
                                                if (h) h.postMessage({ event: "chatNavInVC" });
                                            } catch (_) {}
                                        }
                                    }, 350);
                                }
                                navTrimTimer = setTimeout(() => {
                                    navTrimTimer = null;
                                    if (!document.hidden && typeof window.__landerTrimWebMemory === "function") {
                                        try { window.__landerTrimWebMemory(); } catch (_) {}
                                    }
                                }, 1800);
                            };
                            const origPushState = history.pushState;
                            if (typeof origPushState === "function") {
                                history.pushState = function (...args) {
                                    const res = origPushState.apply(this, args);
                                    scheduleNavTrim();
                                    return res;
                                };
                            }
                            window.addEventListener("popstate", scheduleNavTrim, { passive: true });
                        }
                    } catch (_) {}
                }
            } catch (_) {}

            function bootUX() {
                enforceNoZoomViewport();
                ensureDesktopPlatformClass();
                installDesktopCSS();
                attachAppReadyDetector();
                hideCorruptInstallBanner();
                lockViewportScrollIfDesktopFit();

                if (document.documentElement) {
                    new MutationObserver(ensureDesktopPlatformClass).observe(document.documentElement, {
                        attributes: true,
                        attributeFilter: ["class"]
                    });
                }

                // Low-CPU startup-window banner guard: disconnects automatically after 12s
                // instead of observing every Discord chat DOM mutation forever.
                const mountTarget = document.getElementById("app-mount") || document.body || document.documentElement;
                if (mountTarget && typeof MutationObserver !== "undefined") {
                    let bannerTimer = null;
                    const bannerObserver = new MutationObserver(() => {
                        if (bannerTimer !== null) return;
                        bannerTimer = setTimeout(() => {
                            bannerTimer = null;
                            hideCorruptInstallBanner();
                        }, 300);
                    });
                    bannerObserver.observe(mountTarget, { childList: true, subtree: true });
                    setTimeout(() => {
                        try { bannerObserver.disconnect(); } catch (_) {}
                        if (bannerTimer !== null) {
                            clearTimeout(bannerTimer);
                            bannerTimer = null;
                        }
                        hideCorruptInstallBanner();
                    }, 12000);
                }

                // v10.35 Authentic Windows Discord PC 2026 Visual Refresh Titlebar:
                // 1) Top-left Back (←) & Forward (→) history arrows (March 2026 Discord Desktop update)
                // 2) Full-height 36px Windows 11 caption controls (— □ ×) with real tap actions
                let showWinControls = true;
                let winControlsStyleMounted = false;
                function ensureWinControlsStyle() {
                    if (winControlsStyleMounted && document.getElementById("lander-win-controls-css")) return;
                    const st = document.createElement("style");
                    st.id = "lander-win-controls-css";
                    st.textContent = [
                        "#lander-win-nav {",
                        "  display: inline-flex !important;",
                        "  align-items: center !important;",
                        "  gap: 2px !important;",
                        "  height: 36px !important;",
                        "  margin-right: 6px !important;",
                        "  flex-shrink: 0 !important;",
                        "  -webkit-app-region: no-drag !important;",
                        "}",
                        "#lander-win-nav.lander-hidden {",
                        "  display: none !important;",
                        "}",
                        "#lander-win-nav .lander-nav-btn {",
                        "  appearance: none;",
                        "  border: 0;",
                        "  background: transparent;",
                        "  color: var(--interactive-normal, #b5bac1);",
                        "  width: 28px;",
                        "  height: 26px;",
                        "  padding: 0;",
                        "  margin: 0;",
                        "  display: inline-flex;",
                        "  align-items: center;",
                        "  justify-content: center;",
                        "  border-radius: 6px;",
                        "  cursor: pointer;",
                        "  transition: background-color 0.12s ease, color 0.12s ease;",
                        "}",
                        "#lander-win-nav .lander-nav-btn:hover,",
                        "#lander-win-nav .lander-nav-btn:active {",
                        "  background: rgba(255, 255, 255, 0.10);",
                        "  color: #ffffff;",
                        "}",
                        "#lander-win-controls {",
                        "  display: inline-flex !important;",
                        "  align-items: center !important;",
                        "  height: 36px !important;",
                        "  margin-left: 4px !important;",
                        "  flex-shrink: 0 !important;",
                        "  -webkit-app-region: no-drag !important;",
                        "}",
                        "#lander-win-controls.lander-hidden {",
                        "  display: none !important;",
                        "}",
                        "#lander-win-controls .lander-win-sep {",
                        "  width: 1px;",
                        "  height: 16px;",
                        "  background: rgba(255, 255, 255, 0.10);",
                        "  margin: 0 4px 0 2px;",
                        "  flex-shrink: 0;",
                        "}",
                        "#lander-win-controls .lander-win-btn {",
                        "  appearance: none;",
                        "  border: 0;",
                        "  background: transparent;",
                        "  color: var(--interactive-normal, #b5bac1);",
                        "  width: 40px;",
                        "  height: 36px;",
                        "  padding: 0;",
                        "  margin: 0;",
                        "  display: inline-flex;",
                        "  align-items: center;",
                        "  justify-content: center;",
                        "  cursor: pointer;",
                        "  border-radius: 0;",
                        "  transition: background-color 0.1s ease, color 0.1s ease;",
                        "}",
                        "#lander-win-controls .lander-win-btn:hover,",
                        "#lander-win-controls .lander-win-btn:active {",
                        "  background: rgba(255, 255, 255, 0.10);",
                        "  color: #ffffff;",
                        "}",
                        "#lander-win-controls .lander-win-btn.lander-win-close:hover,",
                        "#lander-win-controls .lander-win-btn.lander-win-close:active {",
                        "  background: #da373c;",
                        "  color: #ffffff;",
                        "}"
                    ].join("\n");
                    (document.head || document.documentElement).appendChild(st);
                    winControlsStyleMounted = true;
                }

                function findDiscordTopBar() {
                    const bars = document.querySelectorAll("[class*='base_'] > [class*='bar_'], [class*='titleBar_']");
                    for (const bar of bars) {
                        if (!bar) continue;
                        const rect = bar.getBoundingClientRect();
                        if (rect.top >= -24 && rect.top <= 64 && (bar.offsetWidth || rect.width) > 120) {
                            return bar;
                        }
                    }
                    return null;
                }

                function findDiscordTopBarTrailing() {
                    const bar = findDiscordTopBar();
                    if (bar) {
                        const t = bar.querySelector(":scope > [class*='trailing_']");
                        if (t && t.id !== "lander-win-controls") return t;
                    }
                    const candidates = document.querySelectorAll("[class*='bar_'] > [class*='trailing_'], [class*='titleBar_'] > [class*='trailing_']");
                    for (const el of candidates) {
                        if (!el || el.id === "lander-win-controls") continue;
                        const oh = el.offsetHeight || 0;
                        const rect = el.getBoundingClientRect();
                        if (oh >= 16 && oh <= 64 && rect.top >= -24 && rect.top <= 64 && (el.offsetWidth || rect.width) > 4) {
                            return el;
                        }
                    }
                    return null;
                }

                function mountWinControlsIfNeeded() {
                    try {
                        ensureWinControlsStyle();
                        const bar = findDiscordTopBar();
                        // 1) Authentic 2026 Discord PC Back / Forward arrows on top-left (only if not natively present)
                        if (bar) {
                            const leading = bar.querySelector(":scope > [class*='leading_']") || bar;
                            const hasNativeNav = Boolean(leading.querySelector("button[aria-label*='Atrás' i], button[aria-label*='Back' i], [class*='backForwardButtons_']"));
                            let navBox = document.getElementById("lander-win-nav");
                            if (!hasNativeNav) {
                                if (!navBox) {
                                    navBox = document.createElement("div");
                                    navBox.id = "lander-win-nav";
                                    navBox.setAttribute("aria-label", "Desktop Navigation");
                                    navBox.innerHTML =
                                        '<button type="button" class="lander-nav-btn" data-nav-act="back" aria-label="Atrás">' +
                                          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M15 6L9 12L15 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
                                        '</button>' +
                                        '<button type="button" class="lander-nav-btn" data-nav-act="forward" aria-label="Adelante">' +
                                          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 6L15 12L9 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
                                        '</button>';
                                    navBox.addEventListener("click", (ev) => {
                                        const btn = ev.target && ev.target.closest ? ev.target.closest("[data-nav-act]") : null;
                                        if (!btn) return;
                                        ev.preventDefault();
                                        ev.stopPropagation();
                                        const act = btn.getAttribute("data-nav-act");
                                        if (act === "back") { try { window.history.back(); } catch (_) {} }
                                        else if (act === "forward") { try { window.history.forward(); } catch (_) {} }
                                    });
                                }
                                navBox.classList.toggle("lander-hidden", !showWinControls);
                                if (navBox.parentElement !== leading) {
                                    leading.insertBefore(navBox, leading.firstChild);
                                }
                            } else if (navBox) {
                                navBox.remove();
                            }
                        }

                        // 2) Authentic Windows 11 Discord PC caption controls (— □ ×) on top-right
                        let box = document.getElementById("lander-win-controls");
                        const trailing = findDiscordTopBarTrailing();
                        if (!trailing) return;
                        if (!box) {
                            box = document.createElement("div");
                            box.id = "lander-win-controls";
                            box.setAttribute("aria-label", "Window Controls");
                            box.innerHTML =
                                '<span class="lander-win-sep" aria-hidden="true"></span>' +
                                '<button type="button" class="lander-win-btn" data-win-act="min" aria-label="Minimize">' +
                                  '<svg width="11" height="11" viewBox="0 0 10 10" fill="none"><path d="M1 5.5H9" stroke="currentColor" stroke-width="1.15" stroke-linecap="square"/></svg>' +
                                '</button>' +
                                '<button type="button" class="lander-win-btn" data-win-act="max" aria-label="Maximize">' +
                                  '<svg width="11" height="11" viewBox="0 0 10 10" fill="none"><rect x="1.5" y="1.5" width="7" height="7" stroke="currentColor" stroke-width="1.1"/></svg>' +
                                '</button>' +
                                '<button type="button" class="lander-win-btn lander-win-close" data-win-act="close" aria-label="Close">' +
                                  '<svg width="11" height="11" viewBox="0 0 10 10" fill="none"><path d="M1.5 1.5L8.5 8.5M8.5 1.5L1.5 8.5" stroke="currentColor" stroke-width="1.15" stroke-linecap="square"/></svg>' +
                                '</button>';
                            box.addEventListener("click", (ev) => {
                                const btn = ev.target && ev.target.closest ? ev.target.closest("[data-win-act]") : null;
                                if (!btn) return;
                                ev.preventDefault();
                                ev.stopPropagation();
                                const act = btn.getAttribute("data-win-act");
                                if (act === "min") {
                                    postNative({ type: "toggleZoomPill" });
                                } else if (act === "max" || act === "close") {
                                    postNative({ type: "openControls" });
                                }
                            });
                        }
                        box.classList.toggle("lander-hidden", !showWinControls);
                        if (box.parentElement !== trailing || trailing.lastElementChild !== box) {
                            trailing.appendChild(box);
                        }
                    } catch (_) {}
                }

                window.__landerSetShowWinControls = function (visible) {
                    showWinControls = Boolean(visible);
                    const box = document.getElementById("lander-win-controls");
                    if (box) {
                        box.classList.toggle("lander-hidden", !showWinControls);
                    }
                    const nav = document.getElementById("lander-win-nav");
                    if (nav) {
                        nav.classList.toggle("lander-hidden", !showWinControls);
                    }
                    if (showWinControls) {
                        mountWinControlsIfNeeded();
                    }
                };

                mountWinControlsIfNeeded();
                let winCtrlTimer = null;
                let winCtrlObserver = null;
                const winCtrlTarget = document.getElementById("app-mount") || document.body || document.documentElement;
                if (winCtrlTarget && !document.getElementById("lander-win-controls")) {
                    winCtrlObserver = new MutationObserver(() => {
                        if (winCtrlTimer !== null) return;
                        winCtrlTimer = setTimeout(() => {
                            winCtrlTimer = null;
                            mountWinControlsIfNeeded();
                            if (document.getElementById("lander-win-controls") && winCtrlObserver) {
                                try { winCtrlObserver.disconnect(); } catch (_) {}
                                winCtrlObserver = null;
                            }
                        }, 400);
                    });
                    winCtrlObserver.observe(winCtrlTarget, { childList: true, subtree: true });
                    // Hard cutoff after 15s so we NEVER observe Discord chat/VC mutations forever (massive 60 FPS win!)
                    setTimeout(() => {
                        if (winCtrlObserver) {
                            try { winCtrlObserver.disconnect(); } catch (_) {}
                            winCtrlObserver = null;
                        }
                    }, 15000);
                }
                setInterval(() => {
                    if (!document.hidden && !document.getElementById("lander-win-controls")) {
                        mountWinControlsIfNeeded();
                    }
                }, 4000);

                // Safety disconnect for appReadyObserver in case page stays minimal
                setTimeout(() => {
                    if (appReadyObserver) {
                        try { appReadyObserver.disconnect(); } catch (_) {}
                        appReadyObserver = null;
                    }
                }, 15000);
            }

            // =========================================================================
            // 10. FULL PC DISCORD FEATURES SUITE (v12.35):
            //  - Real Custom Keybinds Engine (Sistema -> Atajos de teclado personalizados)
            //    with live keydown/keyup execution + optional on-screen Touch PTT button!
            //  - Real PC Game Activity / Rich Presence panel inside Settings (Gateway OP:3)
            //  - Real PC Clips / Recorder panel inside Settings (Hook REC MIC)
            //  - Clean removal of "(limitado)" & "Descarga la aplicación de escritorio" nags
            // =========================================================================
            (() => {
                const KB_STORAGE_KEY = "lander_pc_keybinds_v1";
                const PTT_UI_KEY = "lander_pc_touch_ptt_v1";

                const KB_ACTIONS = [
                    { id: "TOGGLE_MUTE", label: "Silenciar / activar micrófono" },
                    { id: "TOGGLE_DEAFEN", label: "Ensordecer / activar audio" },
                    { id: "PUSH_TO_TALK", label: "Pulsar para hablar (PTT)" },
                    { id: "PUSH_TO_MUTE", label: "Pulsar para silenciar (PTM)" },
                    { id: "TOGGLE_VAD", label: "Alternar Actividad de voz / PTT" },
                    { id: "TOGGLE_STREAMER_MODE", label: "Alternar Modo Streamer" },
                    { id: "DISCONNECT_VOICE", label: "Desconectar del canal de voz" },
                    { id: "MIC_VOL_UP", label: "Subir volumen de entrada (+10%)" },
                    { id: "MIC_VOL_DOWN", label: "Bajar volumen de entrada (-10%)" },
                    { id: "NAV_BACK", label: "Navegar atrás" },
                    { id: "NAV_FWD", label: "Navegar adelante" },
                    { id: "TOGGLE_HOOK", label: "Abrir / cerrar Hook DSP" },
                    { id: "CLIP_TOGGLE", label: "Grabar / Guardar Clip (PC)" },
                    { id: "TOGGLE_MP3", label: "Play / Pausa MP3 (Hook)" },
                    { id: "TOGGLE_SHAKAZ", label: "Alternar Shakaz UDP / Safari WebRTC" }
                ];

                function loadKeybinds() {
                    try {
                        const raw = localStorage.getItem(KB_STORAGE_KEY);
                        if (raw) {
                            const arr = JSON.parse(raw);
                            if (Array.isArray(arr)) return arr;
                        }
                    } catch (_) {}
                    return [
                        { id: "kb_default_mute", action: "TOGGLE_MUTE", combo: "Ctrl+Shift+M", enabled: true },
                        { id: "kb_default_deaf", action: "TOGGLE_DEAFEN", combo: "Ctrl+Shift+D", enabled: true }
                    ];
                }

                function saveKeybinds(list) {
                    try { localStorage.setItem(KB_STORAGE_KEY, JSON.stringify(list)); } catch (_) {}
                }

                let keybinds = loadKeybinds();
                let touchPttEnabled = false;
                try { touchPttEnabled = localStorage.getItem(PTT_UI_KEY) === "1"; } catch (_) {}
                let recordingKbId = null;
                let pttHeld = false;
                let ptmHeld = false;

                function formatKeyEventCombo(e) {
                    const parts = [];
                    if (e.ctrlKey) parts.push("Ctrl");
                    if (e.altKey) parts.push("Alt");
                    if (e.shiftKey) parts.push("Shift");
                    if (e.metaKey) parts.push("Meta");
                    let k = e.key || "";
                    if (k === " ") k = "Space";
                    else if (k.length === 1) k = k.toUpperCase();
                    if (["Control", "Alt", "Shift", "Meta"].indexOf(k) === -1 && k) {
                        parts.push(k);
                    }
                    return parts.join("+");
                }

                function setDiscordMuteState(wantMuted) {
                    const curMuted = Boolean(window.__landerDiscordSelfMuted || window.__yexSelfMuted || window.__landerVoiceSelfMute);
                    if (curMuted === wantMuted) return;
                    triggerDiscordMuteToggle();
                }

                function triggerDiscordMuteToggle() {
                    try {
                        const btn = document.querySelector("button[aria-label*='Silenciar' i], button[aria-label*='Mute' i], button[aria-label*='Activar micrófono' i], button[aria-label*='Unmute' i]");
                        if (btn) { btn.click(); return; }
                    } catch (_) {}
                    try {
                        const d = window.Vencord && window.Vencord.Webpack && window.Vencord.Webpack.Common && window.Vencord.Webpack.Common.FluxDispatcher;
                        if (d && typeof d.dispatch === "function") {
                            d.dispatch({ type: "AUDIO_TOGGLE_SELF_MUTE", context: "default", playSoundEffect: true });
                        }
                    } catch (_) {}
                }

                function triggerDiscordDeafenToggle() {
                    try {
                        const btn = document.querySelector("button[aria-label*='Ensordecer' i], button[aria-label*='Deafen' i], button[aria-label*='Activar audio' i], button[aria-label*='Undeafen' i]");
                        if (btn) { btn.click(); return; }
                    } catch (_) {}
                    try {
                        const d = window.Vencord && window.Vencord.Webpack && window.Vencord.Webpack.Common && window.Vencord.Webpack.Common.FluxDispatcher;
                        if (d && typeof d.dispatch === "function") {
                            d.dispatch({ type: "AUDIO_TOGGLE_SELF_DEAFEN", context: "default", playSoundEffect: true });
                        }
                    } catch (_) {}
                }

                function executeKeybindAction(action, isDown) {
                    try {
                        if (action === "PUSH_TO_TALK") {
                            if (isDown && !pttHeld) {
                                pttHeld = true;
                                setDiscordMuteState(false);
                            } else if (!isDown && pttHeld) {
                                pttHeld = false;
                                setDiscordMuteState(true);
                            }
                            return;
                        }
                        if (action === "PUSH_TO_MUTE") {
                            if (isDown && !ptmHeld) {
                                ptmHeld = true;
                                setDiscordMuteState(true);
                            } else if (!isDown && ptmHeld) {
                                ptmHeld = false;
                                setDiscordMuteState(false);
                            }
                            return;
                        }
                        if (!isDown) return;
                        switch (action) {
                            case "TOGGLE_MUTE":
                                triggerDiscordMuteToggle();
                                break;
                            case "TOGGLE_DEAFEN":
                                triggerDiscordDeafenToggle();
                                break;
                            case "TOGGLE_VAD": {
                                const d = window.Vencord && window.Vencord.Webpack && window.Vencord.Webpack.Common && window.Vencord.Webpack.Common.FluxDispatcher;
                                const mes = window.__landerMediaEngineStore;
                                if (d && typeof d.dispatch === "function") {
                                    const curMode = mes && typeof mes.getMode === "function" ? mes.getMode() : "VOICE_ACTIVITY";
                                    d.dispatch({
                                        type: "AUDIO_SET_MODE",
                                        context: "default",
                                        mode: curMode === "PUSH_TO_TALK" ? "VOICE_ACTIVITY" : "PUSH_TO_TALK",
                                        options: {}
                                    });
                                }
                                break;
                            }
                            case "TOGGLE_STREAMER_MODE": {
                                const d = window.Vencord && window.Vencord.Webpack && window.Vencord.Webpack.Common && window.Vencord.Webpack.Common.FluxDispatcher;
                                if (d && typeof d.dispatch === "function") {
                                    window.__landerStreamerModeOn = !window.__landerStreamerModeOn;
                                    d.dispatch({ type: "STREAMER_MODE_UPDATE", key: "enabled", value: window.__landerStreamerModeOn });
                                }
                                break;
                            }
                            case "DISCONNECT_VOICE": {
                                if (typeof window.__landerFindVoiceReconnectTools === "function") window.__landerFindVoiceReconnectTools();
                                if (window.__landerChannelActions && typeof window.__landerChannelActions.selectVoiceChannel === "function") {
                                    window.__landerChannelActions.selectVoiceChannel(null);
                                } else {
                                    const disc = document.querySelector("button[aria-label*='Desconectar' i], button[aria-label*='Disconnect' i]");
                                    if (disc) disc.click();
                                }
                                break;
                            }
                            case "MIC_VOL_UP":
                            case "MIC_VOL_DOWN": {
                                const cur = typeof window.__landerDiscordInputVol === "number" ? window.__landerDiscordInputVol : 1.0;
                                const next = Math.max(0.0, Math.min(2.0, cur + (action === "MIC_VOL_UP" ? 0.1 : -0.1)));
                                if (typeof window.__landerSetDiscordInputVol === "function") window.__landerSetDiscordInputVol(next);
                                break;
                            }
                            case "NAV_BACK":
                                window.history.back();
                                break;
                            case "NAV_FWD":
                                window.history.forward();
                                break;
                            case "TOGGLE_HOOK":
                                postNative({ type: "toggleHook" });
                                break;
                            case "CLIP_TOGGLE":
                                postNative({ type: "clipToggle" });
                                break;
                            case "TOGGLE_MP3":
                                if (window.__landerHookBridge && typeof window.__landerHookBridge.playMp3 === "function") {
                                    window.__landerHookBridge.playMp3();
                                }
                                break;
                            case "TOGGLE_SHAKAZ":
                                if (typeof window.__landerSetNativeVoiceEnabled === "function") {
                                    window.__landerSetNativeVoiceEnabled(!window.__landerNativeVoiceEnabled, true);
                                }
                                break;
                        }
                    } catch (_) {}
                }

                window.addEventListener("keydown", (e) => {
                    if (recordingKbId) {
                        e.preventDefault();
                        e.stopPropagation();
                        if (e.key === "Escape") {
                            recordingKbId = null;
                            renderKeybindsUI();
                            return;
                        }
                        const combo = formatKeyEventCombo(e);
                        if (combo && !["Ctrl", "Alt", "Shift", "Meta"].includes(combo)) {
                            keybinds = keybinds.map((k) => k.id === recordingKbId ? Object.assign({}, k, { combo }) : k);
                            saveKeybinds(keybinds);
                            recordingKbId = null;
                            renderKeybindsUI();
                        }
                        return;
                    }
                    const tgt = e.target;
                    const isTyping = tgt && (tgt.tagName === "INPUT" || tgt.tagName === "TEXTAREA" || tgt.isContentEditable || (tgt.getAttribute && tgt.getAttribute("role") === "textbox"));
                    const combo = formatKeyEventCombo(e);
                    if (!combo) return;
                    const hasModOrFn = e.ctrlKey || e.altKey || e.metaKey || /^F\d{1,2}$/.test(e.key || "");
                    if (isTyping && !hasModOrFn) return;
                    for (let i = 0; i < keybinds.length; i++) {
                        const kb = keybinds[i];
                        if (!kb.enabled || !kb.combo) continue;
                        if (kb.combo.toLowerCase() === combo.toLowerCase()) {
                            if (e.repeat && kb.action !== "MIC_VOL_UP" && kb.action !== "MIC_VOL_DOWN") return;
                            e.preventDefault();
                            executeKeybindAction(kb.action, true);
                            return;
                        }
                    }
                }, true);

                window.addEventListener("keyup", (e) => {
                    if (!pttHeld && !ptmHeld) return;
                    const k = (e.key === " " ? "Space" : (e.key || "")).toLowerCase();
                    for (let i = 0; i < keybinds.length; i++) {
                        const kb = keybinds[i];
                        if (!kb.enabled || !kb.combo) continue;
                        const lastPart = kb.combo.split("+").pop().toLowerCase();
                        if (lastPart === k) {
                            if (kb.action === "PUSH_TO_TALK" && pttHeld) executeKeybindAction("PUSH_TO_TALK", false);
                            if (kb.action === "PUSH_TO_MUTE" && ptmHeld) executeKeybindAction("PUSH_TO_MUTE", false);
                        }
                    }
                }, true);

                // Floating Touch PTT Button (so iPhone users without physical keyboard can use real PC Push-To-Talk!)
                function syncTouchPttButton() {
                    let btn = document.getElementById("lander-touch-ptt-btn");
                    if (!touchPttEnabled) {
                        if (btn) btn.remove();
                        return;
                    }
                    if (!btn) {
                        btn = document.createElement("button");
                        btn.id = "lander-touch-ptt-btn";
                        btn.type = "button";
                        btn.textContent = "PTT";
                        btn.style.cssText = "position:fixed;right:18px;bottom:86px;z-index:2147483000;width:54px;height:54px;border-radius:27px;border:2px solid rgba(255,255,255,0.22);background:rgba(30,31,34,0.86);color:#dbdee1;font:700 12px/1 gg sans,system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,0.45);touch-action:none;user-select:none;-webkit-user-select:none;";
                        const down = (ev) => {
                            ev.preventDefault();
                            btn.style.background = "#23a55a";
                            btn.style.borderColor = "#4ade80";
                            btn.style.color = "#fff";
                            executeKeybindAction("PUSH_TO_TALK", true);
                        };
                        const up = (ev) => {
                            ev.preventDefault();
                            btn.style.background = "rgba(30,31,34,0.86)";
                            btn.style.borderColor = "rgba(255,255,255,0.22)";
                            btn.style.color = "#dbdee1";
                            executeKeybindAction("PUSH_TO_TALK", false);
                        };
                        btn.addEventListener("pointerdown", down);
                        btn.addEventListener("pointerup", up);
                        btn.addEventListener("pointercancel", up);
                        btn.addEventListener("pointerleave", up);
                        (document.body || document.documentElement).appendChild(btn);
                    }
                }
                syncTouchPttButton();

                function ensurePcPanelCSS() {
                    if (document.getElementById("lander-pc-features-css")) return;
                    const s = document.createElement("style");
                    s.id = "lander-pc-features-css";
                    s.textContent = [
                        ".lpc-card{background:var(--background-secondary,#2b2d31);border:1px solid var(--background-modifier-accent,rgba(255,255,255,0.08));border-radius:10px;padding:16px;margin:12px 0 20px;color:var(--text-normal,#dbdee1);font-family:var(--font-primary,'gg sans',system-ui,sans-serif);}",
                        ".lpc-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;flex-wrap:wrap;}",
                        ".lpc-title{font-size:15px;font-weight:700;color:var(--header-primary,#f2f3f5);}",
                        ".lpc-sub{font-size:12px;color:var(--text-muted,#949ba4);margin-top:2px;}",
                        ".lpc-btn{background:var(--brand-experiment,#5865f2);color:#fff;border:none;border-radius:4px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;}",
                        ".lpc-btn:hover{filter:brightness(1.08);}",
                        ".lpc-btn-sec{background:var(--background-tertiary,#1e1f22);color:var(--text-normal,#dbdee1);border:1px solid rgba(255,255,255,0.12);border-radius:4px;padding:7px 12px;font-size:12px;font-weight:600;cursor:pointer;}",
                        ".lpc-btn-rec{background:#da373c;color:#fff;border:none;border-radius:4px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer;}",
                        ".lpc-row{display:grid;grid-template-columns:1fr auto auto auto;gap:10px;align-items:center;padding:10px 0;border-top:1px solid rgba(255,255,255,0.06);}",
                        ".lpc-sel,.lpc-inp{background:var(--input-background,#1e1f22);color:var(--text-normal,#dbdee1);border:1px solid rgba(255,255,255,0.12);border-radius:4px;padding:8px 10px;font-size:13px;outline:none;width:100%;box-sizing:border-box;}",
                        ".lpc-toggle{display:inline-flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;user-select:none;}",
                        ".lpc-del{background:transparent;color:#f23f43;border:1px solid rgba(242,63,67,0.35);border-radius:4px;padding:6px 9px;font-size:12px;font-weight:700;cursor:pointer;}",
                        ".lpc-grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;}",
                        ".lpc-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);flex-wrap:wrap;}"
                    ].join("\n");
                    (document.head || document.documentElement).appendChild(s);
                }

                function renderKeybindsUI() {
                    const host = document.getElementById("lander-pc-keybinds-panel");
                    if (!host) return;
                    ensurePcPanelCSS();
                    let rowsHtml = "";
                    for (let i = 0; i < keybinds.length; i++) {
                        const kb = keybinds[i];
                        let opts = "";
                        for (let j = 0; j < KB_ACTIONS.length; j++) {
                            const a = KB_ACTIONS[j];
                            opts += '<option value="' + a.id + '"' + (kb.action === a.id ? ' selected' : '') + '>' + a.label + '</option>';
                        }
                        const isRec = recordingKbId === kb.id;
                        rowsHtml +=
                            '<div class="lpc-row" data-kbid="' + kb.id + '">' +
                              '<select class="lpc-sel lpc-act-sel">' + opts + '</select>' +
                              '<button type="button" class="' + (isRec ? 'lpc-btn-rec' : 'lpc-btn-sec') + ' lpc-rec-btn">' + (isRec ? 'Pulsa una tecla... (ESC)' : (kb.combo || 'Grabar atajo')) + '</button>' +
                              '<label class="lpc-toggle"><input type="checkbox" class="lpc-en-chk"' + (kb.enabled ? ' checked' : '') + '><span>Activo</span></label>' +
                              '<button type="button" class="lpc-del lpc-del-btn" title="Eliminar">✕</button>' +
                            '</div>';
                    }
                    host.innerHTML =
                        '<div class="lpc-head">' +
                          '<div>' +
                            '<div class="lpc-title">Atajos de teclado personalizados (Discord PC)</div>' +
                            '<div class="lpc-sub">Funciona en vivo con teclado físico Bluetooth/USB y Pulsar para hablar táctil.</div>' +
                          '</div>' +
                          '<button type="button" class="lpc-btn" id="lpc-add-kb">+ Añadir un atajo de teclado</button>' +
                        '</div>' +
                        (rowsHtml || '<div class="lpc-sub" style="padding:8px 0;">Sin atajos todavía. Pulsa «Añadir un atajo de teclado».</div>') +
                        '<div class="lpc-foot">' +
                          '<label class="lpc-toggle"><input type="checkbox" id="lpc-touch-ptt"' + (touchPttEnabled ? ' checked' : '') + '><span>Botón flotante táctil de Pulsar para hablar (PTT)</span></label>' +
                          '<span class="lpc-sub">Discord PC · Motor nativo activo</span>' +
                        '</div>';

                    const addBtn = host.querySelector("#lpc-add-kb");
                    if (addBtn) {
                        addBtn.onclick = () => {
                            keybinds.push({ id: "kb_" + Date.now(), action: "TOGGLE_MUTE", combo: "", enabled: true });
                            saveKeybinds(keybinds);
                            renderKeybindsUI();
                        };
                    }
                    const pttChk = host.querySelector("#lpc-touch-ptt");
                    if (pttChk) {
                        pttChk.onchange = () => {
                            touchPttEnabled = Boolean(pttChk.checked);
                            try { localStorage.setItem(PTT_UI_KEY, touchPttEnabled ? "1" : "0"); } catch (_) {}
                            syncTouchPttButton();
                        };
                    }
                    host.querySelectorAll(".lpc-row").forEach((row) => {
                        const id = row.getAttribute("data-kbid");
                        const sel = row.querySelector(".lpc-act-sel");
                        const rec = row.querySelector(".lpc-rec-btn");
                        const chk = row.querySelector(".lpc-en-chk");
                        const del = row.querySelector(".lpc-del-btn");
                        if (sel) sel.onchange = () => {
                            keybinds = keybinds.map((k) => k.id === id ? Object.assign({}, k, { action: sel.value }) : k);
                            saveKeybinds(keybinds);
                        };
                        if (rec) rec.onclick = () => {
                            recordingKbId = (recordingKbId === id) ? null : id;
                            renderKeybindsUI();
                        };
                        if (chk) chk.onchange = () => {
                            keybinds = keybinds.map((k) => k.id === id ? Object.assign({}, k, { enabled: Boolean(chk.checked) }) : k);
                            saveKeybinds(keybinds);
                        };
                        if (del) del.onclick = () => {
                            keybinds = keybinds.filter((k) => k.id !== id);
                            if (recordingKbId === id) recordingKbId = null;
                            saveKeybinds(keybinds);
                            renderKeybindsUI();
                        };
                    });
                }

                function buildGameActivityPanel() {
                    ensurePcPanelCSS();
                    const box = document.createElement("div");
                    box.id = "lander-pc-rpc-panel";
                    box.className = "lpc-card";
                    let saved = { enabled: true, type: 0, name: "Valorant", details: "Competitivo", state: "En partida" };
                    try {
                        const raw = localStorage.getItem("lander_pc_rpc_ui_v1");
                        if (raw) saved = Object.assign(saved, JSON.parse(raw));
                    } catch (_) {}
                    box.innerHTML =
                        '<div class="lpc-head">' +
                          '<div>' +
                            '<div class="lpc-title">Actividad de juego · Rich Presence (PC)</div>' +
                            '<div class="lpc-sub">Publica tu estado de juego/actividad real en tu perfil de Discord (Gateway OP:3).</div>' +
                          '</div>' +
                          '<button type="button" class="lpc-btn" id="lpc-rpc-apply">Aplicar estado</button>' +
                        '</div>' +
                        '<div class="lpc-grid2">' +
                          '<select class="lpc-sel" id="lpc-rpc-type">' +
                            '<option value="0"' + (saved.type == 0 ? ' selected' : '') + '>Jugando a</option>' +
                            '<option value="1"' + (saved.type == 1 ? ' selected' : '') + '>Transmitiendo</option>' +
                            '<option value="2"' + (saved.type == 2 ? ' selected' : '') + '>Escuchando</option>' +
                            '<option value="3"' + (saved.type == 3 ? ' selected' : '') + '>Viendo</option>' +
                            '<option value="5"' + (saved.type == 5 ? ' selected' : '') + '>Compitiendo en</option>' +
                          '</select>' +
                          '<input class="lpc-inp" id="lpc-rpc-name" placeholder="Nombre del juego / app" value="' + String(saved.name || "").replace(/"/g, "&quot;") + '" />' +
                        '</div>' +
                        '<div class="lpc-grid2">' +
                          '<input class="lpc-inp" id="lpc-rpc-det" placeholder="Detalles (opcional)" value="' + String(saved.details || "").replace(/"/g, "&quot;") + '" />' +
                          '<input class="lpc-inp" id="lpc-rpc-st" placeholder="Estado (opcional)" value="' + String(saved.state || "").replace(/"/g, "&quot;") + '" />' +
                        '</div>' +
                        '<div class="lpc-foot">' +
                          '<label class="lpc-toggle"><input type="checkbox" id="lpc-rpc-en"' + (saved.enabled ? ' checked' : '') + '><span>Mostrar actividad en mi perfil</span></label>' +
                          '<span class="lpc-sub" id="lpc-rpc-msg">Listo</span>' +
                        '</div>';
                    const apply = box.querySelector("#lpc-rpc-apply");
                    if (apply) {
                        apply.onclick = () => {
                            const next = {
                                enabled: Boolean(box.querySelector("#lpc-rpc-en").checked),
                                type: Number(box.querySelector("#lpc-rpc-type").value) || 0,
                                name: String(box.querySelector("#lpc-rpc-name").value || "Discord PC").trim(),
                                details: String(box.querySelector("#lpc-rpc-det").value || "").trim(),
                                state: String(box.querySelector("#lpc-rpc-st").value || "").trim()
                            };
                            try { localStorage.setItem("lander_pc_rpc_ui_v1", JSON.stringify(next)); } catch (_) {}
                            if (typeof window.__landerUpdateRPC === "function") {
                                window.__landerUpdateRPC(next.enabled ? {
                                    name: next.name,
                                    type: next.type,
                                    details: next.details || undefined,
                                    state: next.state || undefined
                                } : null);
                            }
                            const msg = box.querySelector("#lpc-rpc-msg");
                            if (msg) msg.textContent = next.enabled ? ("Activo: " + next.name) : "Actividad oculta";
                        };
                    }
                    return box;
                }

                function patchDesktopSettingsUI() {
                    try {
                        const settingsRoot = document.querySelector("[class*='standardSidebarView_'], [class*='contentRegion_']");
                        if (!settingsRoot) return;

                        // 1) Strip "(limitado)" / "(limited)" web suffix on Push to Talk label
                        const labels = settingsRoot.querySelectorAll("label, [class*='title_'], [class*='label_'], span, div");
                        for (let i = 0; i < labels.length; i++) {
                            const el = labels[i];
                            if (!el || el.children.length > 0) continue;
                            const t = el.textContent || "";
                            if (t.length > 8 && t.length < 48 && /\((limitado|limited)\)/i.test(t) && /hablar|talk/i.test(t)) {
                                el.textContent = t.replace(/\s*\((limitado|limited)\)\s*/i, "").trim();
                            }
                        }

                        // 2) Replace "browser not supported / download desktop app" callouts with REAL working PC UI!
                        const candidates = settingsRoot.querySelectorAll("[class*='card_'], [class*='notice_'], [class*='warning_'], [class*='info_'], [class*='emptyState_'], [role='note'], [role='status']");
                        for (let i = 0; i < candidates.length; i++) {
                            const el = candidates[i];
                            if (!el || el.dataset.landerPcPatched === "1") continue;
                            if (el.id === "lander-pc-keybinds-panel" || el.id === "lander-pc-rpc-panel") continue;
                            const txt = (el.textContent || "").trim();
                            if (!txt || txt.length > 420) continue;

                            const isKeybindNag = /atajos de teclado personalizados no son compatibles|custom keybinds are not currently supported|atalhos de teclado personalizados não são compatíveis/i.test(txt);
                            if (isKeybindNag) {
                                el.dataset.landerPcPatched = "1";
                                if (!document.getElementById("lander-pc-keybinds-panel")) {
                                    const panel = document.createElement("div");
                                    panel.id = "lander-pc-keybinds-panel";
                                    panel.className = "lpc-card";
                                    el.style.display = "none";
                                    el.parentElement.insertBefore(panel, el.nextSibling);
                                    renderKeybindsUI();
                                } else {
                                    el.style.display = "none";
                                }
                                continue;
                            }

                            const isGameNag = /(juegos registrados|registered games|actividad de juego|game activity|superposición|overlay).*(escritorio|desktop|navegador|browser)|(escritorio|desktop|navegador|browser).*(juegos registrados|registered games|actividad de juego|game activity)/i.test(txt);
                            if (isGameNag) {
                                el.dataset.landerPcPatched = "1";
                                if (!document.getElementById("lander-pc-rpc-panel")) {
                                    el.style.display = "none";
                                    el.parentElement.insertBefore(buildGameActivityPanel(), el.nextSibling);
                                } else {
                                    el.style.display = "none";
                                }
                                continue;
                            }
                        }
                    } catch (_) {}
                }

                // Run ONLY at 900ms intervals when Settings view is actually open (0% overhead in chat/VC!)
                setInterval(() => {
                    if (document.hidden) return;
                    if (document.querySelector("[class*='standardSidebarView_']")) {
                        patchDesktopSettingsUI();
                    }
                }, 900);
            })();

            attachAppReadyDetector();

            if (document.readyState === "loading") {
                document.addEventListener("DOMContentLoaded", bootUX, { once: true });
            } else {
                bootUX();
            }
        })();
