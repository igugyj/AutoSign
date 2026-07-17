// ==UserScript==
// @name         AutoSign
// @namespace    https://github.com/igugyj/AutoSign
// @version      1.1.0
// @description  自动签到框架
// @author       Pfolg
// @license      MIT
// @match        https://www.touchgal.ink/*
// @match        https://www.a3asmr.com/*
// @icon         https://www.touchgal.ink/favicon.ico
// @grant        GM_registerMenuCommand
// @run-at       document-idle
// ==/UserScript==
(function () {
    'use strict';

    const SETTINGS_KEY = 'auto-sign_settings';
    const defaultSettings = {
        notifyMode: 'all',
        logging: true,
    };
    function getSettings() {
        try {
            const raw = localStorage.getItem(SETTINGS_KEY);
            if (raw) {
                return { ...defaultSettings, ...JSON.parse(raw) };
            }
        }
        catch { /* ignore */ }
        return { ...defaultSettings };
    }
    function saveSettings(settings) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    }
    function clearTodayRecords() {
        const prefix = 'auto-sign_sign_';
        const today = new Date().toISOString().slice(0, 10);
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(prefix) && key.includes(today)) {
                keysToRemove.push(key);
            }
        }
        keysToRemove.forEach(key => localStorage.removeItem(key));
    }

    function log(...args) {
        if (getSettings().logging) {
            console.log(...args);
        }
    }

    const modules = [];
    function registerModule(mod) {
        modules.push(mod);
        log(`[AutoSign] Module registered: ${mod.id}`);
    }
    function getModules() {
        return modules;
    }

    const LOG$5 = '[AutoSign - DOM]';
    function waitForElement(selector, timeout = 8000) {
        log(`${LOG$5} Waiting for element: ${selector} (timeout: ${timeout}ms)`);
        return new Promise(resolve => {
            const existing = document.querySelector(selector);
            if (existing) {
                log(`${LOG$5} Element found immediately: ${selector}`);
                resolve(existing);
                return;
            }
            const observer = new MutationObserver(() => {
                const el = document.querySelector(selector);
                if (el) {
                    log(`${LOG$5} Element appeared: ${selector}`);
                    observer.disconnect();
                    resolve(el);
                }
            });
            observer.observe(document.body, { childList: true, subtree: true });
            setTimeout(() => {
                observer.disconnect();
                log(`${LOG$5} Element timeout: ${selector}`);
                resolve(null);
            }, timeout);
        });
    }
    function clickElement(el) {
        if (el instanceof HTMLElement) {
            log(`${LOG$5} Clicking element: ${el.tagName.toLowerCase()}`);
            el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
            el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }));
            el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        }
        else {
            log(`${LOG$5} Cannot click non-HTMLElement: ${el.tagName}`);
        }
    }

    const SELECTORS$1 = {
        userMenuTrigger: 'button[data-slot="trigger"][aria-haspopup="true"]',
        checkinMenuItem: '[data-key="check"]',
    };
    const CHECKIN_TEXT = {
        alreadyDone: '签到过啦'};
    const API$1 = {
        session: '/api/user/session',
        checkIn: '/api/user/status/check-in',
    };

    /* ----- [touchgal] ----- */
    const MODULE_INFO$1 = {
        name: "TouchGal",
        match: "https://www.touchgal.ink/*",
        type: "api+dom",
        author: "Pfolg",
        authorUrl: "https://github.com/igugyj",
        updated: "2026-07-14",
        version: "1.0.0",
        description: "TouchGal 一站式 Galgame 社区签到",
        notes: "API 优先，失败回退到 DOM 点击",
    };
    const LOG$4 = `[AutoSign - ${MODULE_INFO$1.name}]`;
    const FETCH_OPTS = {
        credentials: "include",
        headers: { "X-Requested-With": "kun-fetch" },
    };
    const touchgalModule = {
        id: "touchgal",
        match: MODULE_INFO$1.match,
        info: MODULE_INFO$1,
        async detect() {
            try {
                const res = await fetch(API$1.session, FETCH_OPTS);
                if (res.status === 401)
                    return "not_logged_in";
                const data = await res.json();
                log(`${LOG$4} Session response:`, JSON.stringify(data));
                return data.user?.dailyCheckIn ? "already_done" : "ready";
            }
            catch (e) {
                log(`${LOG$4} API detect failed, fallback to DOM: ${e}`);
            }
            const trigger = await waitForElement(SELECTORS$1.userMenuTrigger, 8000);
            if (!trigger) {
                log(`${LOG$4} User menu trigger not found, not logged in`);
                return "not_logged_in";
            }
            log(`${LOG$4} Opening dropdown`);
            clickElement(trigger);
            const menuItem = await waitForElement(SELECTORS$1.checkinMenuItem, 5000);
            if (!menuItem) {
                log(`${LOG$4} Check-in menu item not found`);
                return "not_applicable";
            }
            const isDisabled = menuItem.getAttribute("aria-disabled") === "true";
            const text = menuItem.textContent || "";
            if (isDisabled || text.includes(CHECKIN_TEXT.alreadyDone)) {
                log(`${LOG$4} Already checked in today`);
                return "already_done";
            }
            log(`${LOG$4} Ready to sign in`);
            return "ready";
        },
        async signIn() {
            try {
                const res = await fetch(API$1.checkIn, { ...FETCH_OPTS, method: "POST" });
                const data = await res.json();
                log(`${LOG$4} Check-in API response:`, data);
                if (data && data.randomMoemoepoints !== undefined) {
                    log(`${LOG$4} Check-in successful, +${data.randomMoemoepoints} moemoepoints`);
                    return true;
                }
                log(`${LOG$4} Already signed in (API)`);
                return true;
            }
            catch (e) {
                log(`${LOG$4} API sign-in failed, fallback to DOM: ${e}`);
            }
            const menuItem = document.querySelector(SELECTORS$1.checkinMenuItem);
            if (!menuItem) {
                log(`${LOG$4} Sign-in failed: menu item not found`);
                return false;
            }
            try {
                log(`${LOG$4} Clicking check-in menu item`);
                clickElement(menuItem);
                return true;
            }
            catch (e) {
                log(`${LOG$4} Sign-in click error: ${e}`);
                return false;
            }
        },
    };

    /* ----- [/touchgal] ----- */

    const SELECTORS = {
        missionButton: '#missionbtn',
    };
    const API = {
        endpoint: 'as/v1/userMission',
    };

    /* ----- [a3asmr] ----- */
    const MODULE_INFO = {
        name: "A3ASMR",
        match: "https://www.a3asmr.com/*",
        type: "api",
        author: "Pfolg",
        authorUrl: "https://github.com/igugyj",
        updated: "2026-07-14",
        version: "1.0.0",
        description: "爱上ASMR 每日签到",
        notes: "通过 fetch /mission 页面 dtapi 提取 REST nonce 后直接调 API",
    };
    const LOG$3 = `[AutoSign - ${MODULE_INFO.name}]`;
    async function fetchMissionPage() {
        try {
            const res = await fetch("/mission", { credentials: "same-origin" });
            const html = await res.text();
            return new DOMParser().parseFromString(html, "text/html");
        }
        catch (e) {
            log(`${LOG$3} Fetch /mission error: ${e}`);
            return null;
        }
    }
    function extractDtapi(html) {
        const m = html.match(/var\s+dtapi\s*=\s*({[\s\S]*?});/);
        if (!m)
            return null;
        try {
            return JSON.parse(m[1]);
        }
        catch {
            return null;
        }
    }
    const a3asmrModule = {
        id: "a3asmr",
        match: MODULE_INFO.match,
        info: MODULE_INFO,
        async detect() {
            const doc = await fetchMissionPage();
            if (!doc)
                return "not_applicable";
            const btn = doc.querySelector(SELECTORS.missionButton);
            if (!btn) {
                const isLoginPage = doc.querySelector("#loginform") || doc.querySelector("body.login");
                return isLoginPage ? "not_logged_in" : "not_applicable";
            }
            const cls = btn.className || "";
            const txt = btn.textContent || "";
            if (cls.includes("signed") ||
                cls.includes("singed") ||
                txt.includes("已签到")) {
                log(`${LOG$3} Already signed in today`);
                return "already_done";
            }
            log(`${LOG$3} Ready to sign in`);
            return "ready";
        },
        async signIn() {
            const res = await fetch("/mission", { credentials: "same-origin" });
            const html = await res.text();
            const dtapi = extractDtapi(html);
            if (!dtapi || !dtapi.rest_url || !dtapi.wp_rest) {
                log(`${LOG$3} dtapi not found in fetched page`);
                return false;
            }
            const url = `${dtapi.rest_url}${API.endpoint}?_wpnonce=${dtapi.wp_rest}`;
            try {
                const apiRes = await fetch(url, { method: "POST" });
                const data = await apiRes.json();
                log(`${LOG$3} API response:`, data);
                if (data.success == 1)
                    return true;
                if (data.msg && data.msg.includes("已经签到")) {
                    log(`${LOG$3} Already signed in today (API)`);
                    return true;
                }
                log(`${LOG$3} Sign-in failed: ${data.msg}`);
                return false;
            }
            catch (e) {
                log(`${LOG$3} Sign-in network error: ${e}`);
                return false;
            }
        },
    };

    /* ----- [/a3asmr] ----- */

    const STRINGS = {
        panel: {
            title: 'AutoSign',
            tabSettings: '设置',
            tabModules: '模块信息',
            tabAbout: '关于',
            menuCommand: 'AutoSign 面板',
        },
        settings: {
            groupNotify: '通知模式',
            optionAll: '显示所有通知（成功+失败）',
            optionEssential: '只显示必要通知（仅成功）',
            logLabel: '打印日志到控制台',
            btnTest: '测试通知',
            btnClear: '清除今日签到记录',
            btnCleared: '已清除',
            toastTest: '测试通知',
        },
        moduleInfo: {
            empty: '暂无已注册模块',
            labelType: '类型',
            labelVersion: '版本',
            labelMatch: '匹配',
            labelAuthor: '作者',
            labelNotes: '备注',
            toggleOpen: '详情 ▸',
            toggleClose: '详情 ▾',
        },
        about: {
            labelVersion: '版本',
            labelRepo: '仓库',
            labelAuthor: '作者',
            labelFeedback: '反馈',
            labelLicense: '许可',
        },
        toast: {
            success: '签到成功',
            failure: '签到失败',
            alreadyDone: '今日已签到',
        },
    };

    var css = ".auto-sign-toast {\n  position: fixed;\n  z-index: 999999;\n  bottom: 16px;\n  right: 16px;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 10px 16px;\n  background: #ffffff;\n  border-radius: 8px;\n  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);\n  font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif;\n  font-size: 14px;\n  line-height: 1.4;\n  color: #333333;\n  white-space: nowrap;\n  overflow: hidden;\n  border-left: 3px solid #60a5fa;\n  animation: auto-sign-slide-in 0.3s ease-out forwards;\n}\n\n.auto-sign-toast--failure {\n  border-left-color: #f87171;\n}\n\n.auto-sign-toast__icon {\n  width: 18px;\n  height: 18px;\n  flex-shrink: 0;\n  fill: currentColor;\n}\n\n.auto-sign-toast__icon--success {\n  color: #60a5fa;\n}\n\n.auto-sign-toast__icon--failure {\n  color: #f87171;\n}\n\n.auto-sign-toast__text {\n  max-width: 200px;\n  overflow: hidden;\n  white-space: nowrap;\n}\n\n.auto-sign-toast--fade-out {\n  opacity: 0;\n  transition: opacity 0.5s ease-out;\n}\n\n@keyframes auto-sign-slide-in {\n  from {\n    transform: translateX(100%);\n    opacity: 0;\n  }\n  to {\n    transform: translateX(0);\n    opacity: 1;\n  }\n}\n\n/* Settings panel */\n.auto-sign-settings-overlay {\n  position: fixed;\n  z-index: 999998;\n  inset: 0;\n  background: rgba(0, 0, 0, 0.3);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  animation: auto-sign-fade-in 0.2s ease-out forwards;\n}\n\n.auto-sign-settings-panel {\n  background: #ffffff;\n  border-radius: 12px;\n  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);\n  width: 380px;\n  max-width: 90vw;\n  font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif;\n  font-size: 14px;\n  color: #333333;\n  overflow: hidden;\n  animation: auto-sign-scale-in 0.2s ease-out forwards;\n}\n\n.auto-sign-settings-title {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 16px 20px;\n  font-size: 16px;\n  font-weight: 600;\n  border-bottom: 1px solid #f0f0f0;\n}\n\n.auto-sign-settings-close {\n  background: none;\n  border: none;\n  cursor: pointer;\n  font-size: 16px;\n  color: #999;\n  padding: 4px;\n  border-radius: 4px;\n}\n\n.auto-sign-settings-close:hover {\n  background: #f5f5f5;\n  color: #333;\n}\n\n.auto-sign-settings-group {\n  padding: 12px 20px;\n  border-bottom: 1px solid #f0f0f0;\n}\n\n.auto-sign-settings-group-title {\n  font-size: 12px;\n  color: #888;\n  margin-bottom: 8px;\n  text-transform: uppercase;\n  letter-spacing: 0.5px;\n}\n\n.auto-sign-settings-option {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 6px 0;\n  cursor: pointer;\n  font-size: 14px;\n}\n\n.auto-sign-settings-option input[type=\"radio\"],\n.auto-sign-settings-option input[type=\"checkbox\"] {\n  accent-color: #60a5fa;\n  cursor: pointer;\n}\n\n.auto-sign-settings-btn {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  padding: 6px 0;\n  cursor: pointer;\n  font-size: 13px;\n  color: #60a5fa;\n  background: none;\n  border: none;\n}\n\n.auto-sign-settings-btn:hover {\n  color: #3b82f6;\n  text-decoration: underline;\n}\n\n.auto-sign-settings-footer {\n  padding: 12px 20px;\n  display: flex;\n  justify-content: flex-end;\n}\n\n.auto-sign-settings-close-btn {\n  padding: 6px 20px;\n  background: #60a5fa;\n  color: #fff;\n  border: none;\n  border-radius: 6px;\n  cursor: pointer;\n  font-size: 13px;\n}\n\n.auto-sign-settings-close-btn:hover {\n  background: #3b82f6;\n}\n\n/* Module info panel */\n.auto-sign-modules-overlay {\n  position: fixed;\n  z-index: 999998;\n  inset: 0;\n  background: rgba(0, 0, 0, 0.3);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  animation: auto-sign-fade-in 0.2s ease-out forwards;\n}\n\n.auto-sign-modules-panel {\n  background: #ffffff;\n  border-radius: 12px;\n  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);\n  width: 450px;\n  max-width: 90vw;\n  max-height: 80vh;\n  overflow-y: auto;\n  font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif;\n  font-size: 14px;\n  color: #333333;\n  animation: auto-sign-scale-in 0.2s ease-out forwards;\n}\n\n.auto-sign-modules-title {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 16px 20px;\n  font-size: 16px;\n  font-weight: 600;\n  border-bottom: 1px solid #f0f0f0;\n}\n\n.auto-sign-modules-close {\n  background: none;\n  border: none;\n  cursor: pointer;\n  font-size: 16px;\n  color: #999;\n  padding: 4px;\n  border-radius: 4px;\n}\n\n.auto-sign-modules-close:hover {\n  background: #f5f5f5;\n  color: #333;\n}\n\n.auto-sign-module-card {\n  border-bottom: 1px solid #f0f0f0;\n}\n\n.auto-sign-module-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 12px 20px;\n}\n\n.auto-sign-module-name {\n  color: #333;\n  text-decoration: none;\n  font-weight: 500;\n  cursor: pointer;\n}\n\n.auto-sign-module-name:hover {\n  color: #60a5fa;\n}\n\n.auto-sign-module-toggle {\n  background: none;\n  border: none;\n  padding: 4px 0;\n  font-size: 12px;\n  color: #888;\n  cursor: pointer;\n}\n\n.auto-sign-module-toggle:hover {\n  color: #60a5fa;\n}\n\n.auto-sign-module-detail {\n  overflow: hidden;\n  transition: max-height 0.3s ease;\n}\n\n.auto-sign-module-description {\n  padding: 0 20px 8px;\n  font-size: 13px;\n  color: #666;\n}\n\n.auto-sign-module-meta {\n  padding: 0 20px 8px;\n  font-size: 12px;\n  color: #888;\n  line-height: 1.8;\n}\n\n.auto-sign-module-meta a {\n  color: #60a5fa;\n  text-decoration: none;\n}\n\n.auto-sign-module-meta a:hover {\n  text-decoration: underline;\n}\n\n.auto-sign-module-notes {\n  padding: 0 20px 12px;\n  font-size: 12px;\n  color: #aaa;\n  font-style: italic;\n}\n\n.auto-sign-modules-footer {\n  padding: 12px 20px;\n  display: flex;\n  justify-content: flex-end;\n}\n\n/* Panel */\n.auto-sign-panel-overlay {\n  position: fixed;\n  z-index: 999998;\n  inset: 0;\n  background: rgba(0, 0, 0, 0.3);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  animation: auto-sign-fade-in 0.2s ease-out forwards;\n}\n\n.auto-sign-panel {\n  background: #ffffff;\n  border-radius: 12px;\n  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);\n  width: 450px;\n  max-width: 90vw;\n  max-height: 80vh;\n  font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif;\n  font-size: 14px;\n  color: #333333;\n  display: flex;\n  flex-direction: column;\n  animation: auto-sign-scale-in 0.2s ease-out forwards;\n}\n\n.auto-sign-panel-title {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 16px 20px;\n  font-size: 16px;\n  font-weight: 600;\n  border-bottom: 1px solid #f0f0f0;\n}\n\n.auto-sign-panel-close {\n  background: none;\n  border: none;\n  cursor: pointer;\n  font-size: 16px;\n  color: #999;\n  padding: 4px;\n  border-radius: 4px;\n}\n\n.auto-sign-panel-close:hover {\n  background: #f5f5f5;\n  color: #333;\n}\n\n.auto-sign-panel-tabs {\n  display: flex;\n  border-bottom: 1px solid #f0f0f0;\n}\n\n.auto-sign-panel-tab {\n  flex: 1;\n  padding: 10px;\n  text-align: center;\n  font-size: 13px;\n  color: #888;\n  cursor: pointer;\n  border: none;\n  background: none;\n  border-bottom: 2px solid transparent;\n  transition: color 0.15s, border-color 0.15s;\n}\n\n.auto-sign-panel-tab:hover {\n  color: #333;\n}\n\n.auto-sign-panel-tab--active {\n  color: #60a5fa;\n  border-bottom-color: #60a5fa;\n  font-weight: 500;\n}\n\n.auto-sign-panel-content {\n  flex: 1;\n  overflow-y: auto;\n  min-height: 0;\n}\n\n/* About page */\n.auto-sign-about-row {\n  display: flex;\n  align-items: center;\n  padding: 10px 20px;\n  border-bottom: 1px solid #f0f0f0;\n  font-size: 14px;\n}\n\n.auto-sign-about-row:last-child {\n  border-bottom: none;\n}\n\n.auto-sign-about-label {\n  width: 60px;\n  color: #888;\n  flex-shrink: 0;\n}\n\n.auto-sign-about-value {\n  color: #333;\n}\n\n.auto-sign-about-link {\n  color: #60a5fa;\n  text-decoration: none;\n}\n\n.auto-sign-about-link:hover {\n  text-decoration: underline;\n}\n\n@keyframes auto-sign-fade-in {\n  from { opacity: 0; }\n  to { opacity: 1; }\n}\n\n@keyframes auto-sign-scale-in {\n  from { transform: scale(0.95); opacity: 0; }\n  to { transform: scale(1); opacity: 1; }\n}\n";

    function createSvgIcon(path) {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 512 512');
        svg.setAttribute('width', '18');
        svg.setAttribute('height', '18');
        const p = document.createElementNS(ns, 'path');
        p.setAttribute('d', path);
        svg.appendChild(p);
        return svg;
    }
    function iconCheckCircle(className) {
        const svg = createSvgIcon('M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM369 209L241 337c-9.4 9.4-24.6 9.4-33.9 0l-64-64c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L335 175c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z');
        if (className)
            svg.classList.add(className);
        return svg;
    }
    function iconTimesCircle(className) {
        const svg = createSvgIcon('M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM175 175c9.4-9.4 24.6-9.4 33.9 0l47 47 47-47c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9l-47 47 47 47c9.4 9.4 9.4 24.6 0 33.9s-24.6 9.4-33.9 0l-47-47-47 47c-9.4 9.4-24.6 9.4-33.9 0s-9.4-24.6 0-33.9l47-47-47-47c-9.4-9.4-9.4-24.6 0-33.9z');
        svg.classList.add(className);
        return svg;
    }
    function iconTimes(className) {
        const svg = createSvgIcon('M342.6 150.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 210.7 86.6 105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L146.7 256 41.4 361.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 301.3 297.4 406.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.3 256 342.6 150.6z');
        return svg;
    }
    function iconEraser(className) {
        const svg = createSvgIcon('M290.7 57.4L57.4 290.7c-25 25-25 65.5 0 90.5l80 80c12 12 28.3 18.7 45.3 18.7H432c13.3 0 24-10.7 24-24s-10.7-24-24-24H278.6l193.4-193.4c25-25 25-65.5 0-90.5l-80-80c-25-25-65.5-25-90.5 0z');
        return svg;
    }
    function iconBell(className) {
        const svg = createSvgIcon('M224 0c-17.7 0-32 14.3-32 32V51.2C119 66 64 130.6 64 208v18.8c0 47-17.3 92.4-48.5 127.6l-7.4 8.3c-8.4 9.4-10.4 22.9-5.3 34.4S19.4 416 32 416H416c12.6 0 24-7.4 29.2-18.9s3.1-25-5.3-34.4l-7.4-8.3C401.3 319.2 384 273.9 384 226.8V208c0-77.4-55-142-128-156.8V32c0-17.7-14.3-32-32-32zM288 448H160c0 35.3 28.7 64 64 64s64-28.7 64-64z');
        return svg;
    }

    const LOG$2 = '[AutoSign - Toast]';
    let styleInjected$1 = false;
    function injectStyles$1() {
        if (styleInjected$1)
            return;
        const style = document.createElement('style');
        style.textContent = css;
        document.head.appendChild(style);
        styleInjected$1 = true;
        log(`${LOG$2} Styles injected`);
    }
    function showToast(options) {
        log(`${LOG$2} Showing: ${options.text}`);
        injectStyles$1();
        const existing = document.querySelector('.auto-sign-toast');
        if (existing)
            existing.remove();
        const toast = document.createElement('div');
        toast.className = 'auto-sign-toast' + (options.success ? '' : ' auto-sign-toast--failure');
        const icon = options.success
            ? iconCheckCircle('auto-sign-toast__icon--success')
            : iconTimesCircle('auto-sign-toast__icon--failure');
        icon.classList.add('auto-sign-toast__icon');
        const text = document.createElement('span');
        text.className = 'auto-sign-toast__text';
        text.textContent = options.text;
        toast.appendChild(icon);
        toast.appendChild(text);
        document.body.appendChild(toast);
        setTimeout(() => {
            log(`${LOG$2} Fading out`);
            toast.classList.add('auto-sign-toast--fade-out');
        }, 3000);
        setTimeout(() => {
            log(`${LOG$2} Removed from DOM`);
            toast.remove();
        }, 3500);
    }

    const LOG$1 = '[AutoSign - Storage]';
    const KEY_PREFIX = 'auto-sign_sign';
    function todayKey(siteId) {
        const date = new Date().toISOString().slice(0, 10);
        return `${KEY_PREFIX}_${siteId}_${date}`;
    }
    function isSignedInToday(siteId) {
        const result = localStorage.getItem(todayKey(siteId)) !== null;
        log(`${LOG$1} ${siteId} signed in today: ${result}`);
        return result;
    }
    function markSignedInToday(siteId) {
        localStorage.setItem(todayKey(siteId), '1');
        log(`${LOG$1} ${siteId} marked as signed in today`);
    }

    const pendingLocks = new Set();
    function urlMatches(url, pattern) {
        if (pattern === '*')
            return true;
        const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
        return regex.test(url);
    }
    function isSiteMatch(mod, url) {
        const patterns = Array.isArray(mod.match) ? mod.match : [mod.match];
        return patterns.some(p => urlMatches(url, p));
    }
    async function handleModule(mod) {
        if (pendingLocks.has(mod.id)) {
            log(`[AutoSign] ${mod.id} already being processed, skip`);
            return;
        }
        pendingLocks.add(mod.id);
        try {
            if (isSignedInToday(mod.id)) {
                log(`[AutoSign] ${mod.id} already signed in today, skip`);
                if (getSettings().notifyMode === 'all') {
                    showToast({ text: STRINGS.toast.alreadyDone, success: true });
                }
                return;
            }
            log(`[AutoSign] Detecting site: ${mod.id}`);
            let status;
            try {
                status = await mod.detect();
            }
            catch {
                log(`[AutoSign] Detect error on ${mod.id}, skip`);
                return;
            }
            log(`[AutoSign] ${mod.id} status: ${status}`);
            if (status === 'already_done') {
                markSignedInToday(mod.id);
                if (getSettings().notifyMode === 'all') {
                    showToast({ text: STRINGS.toast.alreadyDone, success: true });
                }
                return;
            }
            if (status !== 'ready')
                return;
            log(`[AutoSign] Signing in: ${mod.id}`);
            let success;
            try {
                success = await mod.signIn();
            }
            catch {
                log(`[AutoSign] Sign-in error on ${mod.id}, skip`);
                return;
            }
            log(`[AutoSign] ${mod.id} sign-in result: ${success}`);
            if (success) {
                markSignedInToday(mod.id);
                showToast({ text: STRINGS.toast.success, success: true });
            }
            else {
                if (getSettings().notifyMode === 'all') {
                    showToast({ text: STRINGS.toast.failure, success: false });
                }
            }
        }
        finally {
            pendingLocks.delete(mod.id);
        }
    }
    function retryPending() {
        const url = window.location.href;
        const modules = getModules();
        const pending = modules.filter(mod => isSiteMatch(mod, url) && !isSignedInToday(mod.id));
        if (pending.length === 0)
            return;
        log(`[AutoSign] Retry scanning ${pending.length} pending module(s)`);
        pending.forEach(mod => handleModule(mod));
    }
    function run() {
        const url = window.location.href;
        log(`[AutoSign] Running on: ${url}`);
        const modules = getModules();
        const matched = modules.filter(mod => isSiteMatch(mod, url));
        if (matched.length === 0) {
            log(`[AutoSign] No matching module for URL, skip`);
            return;
        }
        matched.forEach(mod => handleModule(mod));
        const INTERVAL_MS = 30000;
        log(`[AutoSign] Starting interval scan every ${INTERVAL_MS / 1000}s`);
        setInterval(retryPending, INTERVAL_MS);
    }

    const LOG = '[AutoSign - Settings]';
    function svgToHtml$1(svg) {
        const serializer = new XMLSerializer();
        return serializer.serializeToString(svg);
    }
    function createSettingsContent() {
        const frag = document.createDocumentFragment();
        const settings = getSettings();
        const group1 = document.createElement('div');
        group1.className = 'auto-sign-settings-group';
        group1.innerHTML = `<div class="auto-sign-settings-group-title">${STRINGS.settings.groupNotify}</div>`;
        const options = [
            { value: 'all', label: STRINGS.settings.optionAll },
            { value: 'essential', label: STRINGS.settings.optionEssential },
        ];
        let selectedValue = settings.notifyMode;
        options.forEach(opt => {
            const row = document.createElement('label');
            row.className = 'auto-sign-settings-option';
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'auto-sign-notify';
            radio.value = opt.value;
            radio.checked = opt.value === selectedValue;
            radio.addEventListener('change', () => {
                if (radio.checked) {
                    selectedValue = opt.value;
                    const s = getSettings();
                    s.notifyMode = selectedValue;
                    saveSettings(s);
                    log(`${LOG} notifyMode changed to: ${selectedValue}`);
                }
            });
            const label = document.createElement('span');
            label.textContent = opt.label;
            row.appendChild(radio);
            row.appendChild(label);
            group1.appendChild(row);
        });
        frag.appendChild(group1);
        const group2 = document.createElement('div');
        group2.className = 'auto-sign-settings-group';
        const logRow = document.createElement('label');
        logRow.className = 'auto-sign-settings-option';
        const logCheck = document.createElement('input');
        logCheck.type = 'checkbox';
        logCheck.checked = settings.logging;
        logCheck.addEventListener('change', () => {
            const s = getSettings();
            s.logging = logCheck.checked;
            saveSettings(s);
        });
        const logLabel = document.createElement('span');
        logLabel.textContent = STRINGS.settings.logLabel;
        logRow.appendChild(logCheck);
        logRow.appendChild(logLabel);
        group2.appendChild(logRow);
        frag.appendChild(group2);
        const group3 = document.createElement('div');
        group3.className = 'auto-sign-settings-group';
        const testBtn = document.createElement('button');
        testBtn.className = 'auto-sign-settings-btn';
        testBtn.innerHTML = svgToHtml$1(iconBell()) + ` ${STRINGS.settings.btnTest}`;
        testBtn.addEventListener('click', () => {
            try {
                showToast({ text: STRINGS.settings.toastTest, success: true });
            }
            catch (e) {
                log(`${LOG} Test notification error: ${e}`);
            }
        });
        group3.appendChild(testBtn);
        const clearBtn = document.createElement('button');
        clearBtn.className = 'auto-sign-settings-btn';
        clearBtn.innerHTML = svgToHtml$1(iconEraser()) + ` ${STRINGS.settings.btnClear}`;
        clearBtn.addEventListener('click', () => {
            clearTodayRecords();
            log(`${LOG} Today records cleared`);
            clearBtn.innerHTML = svgToHtml$1(iconCheckCircle()) + ` ${STRINGS.settings.btnCleared}`;
            setTimeout(() => {
                clearBtn.innerHTML = svgToHtml$1(iconEraser()) + ` ${STRINGS.settings.btnClear}`;
            }, 2000);
        });
        group3.appendChild(clearBtn);
        frag.appendChild(group3);
        return frag;
    }

    function matchToUrl(pattern) {
        return pattern.replace(/\*.*$/, "");
    }
    function createModuleCard(mod) {
        const info = mod.info;
        const card = document.createElement("div");
        card.className = "auto-sign-module-card";
        const header = document.createElement("div");
        header.className = "auto-sign-module-header";
        const name = document.createElement("a");
        name.className = "auto-sign-module-name";
        if (info) {
            const patterns = typeof mod.match === "string" ? [mod.match] : mod.match;
            name.href = matchToUrl(patterns[0]);
            name.target = "_blank";
            name.textContent = `${info.name}`;
        }
        else {
            name.textContent = mod.id;
        }
        const toggle = document.createElement("button");
        toggle.className = "auto-sign-module-toggle";
        toggle.textContent = "详情 ▸";
        header.appendChild(name);
        header.appendChild(toggle);
        const detail = document.createElement("div");
        detail.className = "auto-sign-module-detail";
        if (info) {
            if (info.description) {
                const desc = document.createElement("div");
                desc.className = "auto-sign-module-description";
                desc.textContent = info.description;
                detail.appendChild(desc);
            }
            const meta = document.createElement("div");
            meta.className = "auto-sign-module-meta";
            const typeLine = document.createElement("div");
            typeLine.textContent = `${STRINGS.moduleInfo.labelType}: ${info.type}${info.version ? `  |  ${STRINGS.moduleInfo.labelVersion}: ${info.version}` : ""}`;
            meta.appendChild(typeLine);
            const matchLine = document.createElement("div");
            const patterns = typeof mod.match === "string" ? [mod.match] : mod.match;
            matchLine.textContent = `${STRINGS.moduleInfo.labelMatch}: ${patterns.join(", ")}`;
            meta.appendChild(matchLine);
            if (info.author) {
                const authorLine = document.createElement("div");
                if (info.authorUrl) {
                    const authorLink = document.createElement("a");
                    authorLink.href = info.authorUrl;
                    authorLink.target = "_blank";
                    authorLink.textContent = `${STRINGS.moduleInfo.labelAuthor}: ${info.author}`;
                    authorLine.appendChild(authorLink);
                }
                else {
                    authorLine.textContent = `${STRINGS.moduleInfo.labelAuthor}: ${info.author}`;
                }
                meta.appendChild(authorLine);
            }
            detail.appendChild(meta);
            if (info.notes) {
                const notes = document.createElement("div");
                notes.className = "auto-sign-module-notes";
                notes.textContent = `${STRINGS.moduleInfo.labelNotes}: ${info.notes}`;
                detail.appendChild(notes);
            }
        }
        toggle.addEventListener("click", (e) => {
            e.stopPropagation();
            const expanded = detail.style.maxHeight !== "0px" && detail.style.maxHeight !== "";
            if (expanded) {
                detail.style.maxHeight = "0px";
                toggle.textContent = STRINGS.moduleInfo.toggleOpen;
            }
            else {
                detail.style.maxHeight = detail.scrollHeight + "px";
                toggle.textContent = STRINGS.moduleInfo.toggleClose;
            }
        });
        detail.style.maxHeight = "0px";
        detail.style.overflow = "hidden";
        card.appendChild(header);
        card.appendChild(detail);
        return card;
    }
    function createModulesContent() {
        const frag = document.createDocumentFragment();
        const modules = getModules();
        if (modules.length === 0) {
            const empty = document.createElement("div");
            empty.style.cssText =
                "padding: 32px 20px; text-align: center; color: #999; font-size: 13px;";
            empty.textContent = STRINGS.moduleInfo.empty;
            frag.appendChild(empty);
        }
        else {
            modules.forEach((mod) => {
                frag.appendChild(createModuleCard(mod));
            });
        }
        return frag;
    }

    function createAboutContent() {
        const frag = document.createDocumentFragment();
        const VERSION = '1.1.0';
        const about = document.createElement('div');
        about.className = 'auto-sign-about';
        const rows = [
            { label: STRINGS.about.labelVersion, value: VERSION },
            { label: STRINGS.about.labelRepo, value: 'igugyj/AutoSign', link: 'https://github.com/igugyj/AutoSign' },
            { label: STRINGS.about.labelAuthor, value: 'Pfolg' },
            { label: STRINGS.about.labelFeedback, value: 'GitHub Issues', link: 'https://github.com/igugyj/AutoSign/issues' },
            { label: STRINGS.about.labelLicense, value: 'MIT' },
        ];
        rows.forEach(r => {
            const row = document.createElement('div');
            row.className = 'auto-sign-about-row';
            const label = document.createElement('span');
            label.className = 'auto-sign-about-label';
            label.textContent = r.label;
            const value = document.createElement('span');
            value.className = 'auto-sign-about-value';
            if (r.link) {
                const a = document.createElement('a');
                a.className = 'auto-sign-about-link';
                a.href = r.link;
                a.target = '_blank';
                a.textContent = r.value;
                value.appendChild(a);
            }
            else {
                value.textContent = r.value;
            }
            row.appendChild(label);
            row.appendChild(value);
            about.appendChild(row);
        });
        frag.appendChild(about);
        return frag;
    }

    let styleInjected = false;
    function injectStyles() {
        if (styleInjected)
            return;
        const style = document.createElement('style');
        style.textContent = css;
        document.head.appendChild(style);
        styleInjected = true;
    }
    function removePanel() {
        const overlay = document.querySelector('.auto-sign-panel-overlay');
        if (overlay)
            overlay.remove();
    }
    function svgToHtml(svg) {
        const serializer = new XMLSerializer();
        return serializer.serializeToString(svg);
    }
    function showPanel() {
        injectStyles();
        const existing = document.querySelector('.auto-sign-panel-overlay');
        if (existing)
            return;
        const overlay = document.createElement('div');
        overlay.className = 'auto-sign-panel-overlay';
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay)
                removePanel();
        });
        const panel = document.createElement('div');
        panel.className = 'auto-sign-panel';
        const title = document.createElement('div');
        title.className = 'auto-sign-panel-title';
        title.textContent = STRINGS.panel.title;
        const closeBtn = document.createElement('button');
        closeBtn.className = 'auto-sign-panel-close';
        closeBtn.innerHTML = svgToHtml(iconTimes());
        closeBtn.addEventListener('click', removePanel);
        title.appendChild(closeBtn);
        panel.appendChild(title);
        const tabNames = [STRINGS.panel.tabSettings, STRINGS.panel.tabModules, STRINGS.panel.tabAbout];
        const tabContentCreators = [createSettingsContent, createModulesContent, createAboutContent];
        const tabs = document.createElement('div');
        tabs.className = 'auto-sign-panel-tabs';
        const contentArea = document.createElement('div');
        contentArea.className = 'auto-sign-panel-content';
        function switchTab(index) {
            tabEls.forEach((el, i) => {
                el.classList.toggle('auto-sign-panel-tab--active', i === index);
            });
            contentArea.innerHTML = '';
            const frag = tabContentCreators[index]();
            contentArea.appendChild(frag);
        }
        const tabEls = [];
        tabNames.forEach((name, i) => {
            const tab = document.createElement('button');
            tab.className = 'auto-sign-panel-tab';
            tab.textContent = name;
            tab.addEventListener('click', () => switchTab(i));
            tabs.appendChild(tab);
            tabEls.push(tab);
        });
        panel.appendChild(tabs);
        panel.appendChild(contentArea);
        overlay.appendChild(panel);
        document.body.appendChild(overlay);
        switchTab(0);
    }
    if (typeof GM_registerMenuCommand !== 'undefined') {
        GM_registerMenuCommand(STRINGS.panel.menuCommand, showPanel);
    }

    log(`[AutoSign] Starting up`);
    registerModule(touchgalModule);
    registerModule(a3asmrModule);
    if (document.readyState === 'loading') {
        log(`[AutoSign] Waiting for DOMContentLoaded`);
        document.addEventListener('DOMContentLoaded', run);
    }
    else {
        run();
    }

})();
