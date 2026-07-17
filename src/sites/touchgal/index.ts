import type { SiteModule, SignInStatus, ModuleInfo } from "../../core/types";
import { waitForElement, clickElement } from "../../utils/dom";
import { SELECTORS, CHECKIN_TEXT, API } from "./config";
import { log } from "../../utils/log";

const MODULE_INFO: ModuleInfo = {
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

const LOG = `[AutoSign - ${MODULE_INFO.name}]`;

const FETCH_OPTS = {
  credentials: "include" as RequestCredentials,
  headers: { "X-Requested-With": "kun-fetch" },
};

export const touchgalModule: SiteModule = {
  id: "touchgal",
  match: MODULE_INFO.match,
  info: MODULE_INFO,

  async detect(): Promise<SignInStatus> {
    try {
      const res = await fetch(API.session, FETCH_OPTS);
      if (res.status === 401) return "not_logged_in";
      const data = await res.json();
      log(`${LOG} Session response:`, JSON.stringify(data));
      return data.user?.dailyCheckIn ? "already_done" : "ready";
    } catch (e) {
      log(`${LOG} API detect failed, fallback to DOM: ${e}`);
    }

    const trigger = await waitForElement(SELECTORS.userMenuTrigger, 8000);
    if (!trigger) {
      log(`${LOG} User menu trigger not found, not logged in`);
      return "not_logged_in";
    }

    log(`${LOG} Opening dropdown`);
    clickElement(trigger);

    const menuItem = await waitForElement(SELECTORS.checkinMenuItem, 5000);
    if (!menuItem) {
      log(`${LOG} Check-in menu item not found`);
      return "not_applicable";
    }

    const isDisabled = menuItem.getAttribute("aria-disabled") === "true";
    const text = menuItem.textContent || "";

    if (isDisabled || text.includes(CHECKIN_TEXT.alreadyDone)) {
      log(`${LOG} Already checked in today`);
      return "already_done";
    }

    log(`${LOG} Ready to sign in`);
    return "ready";
  },

  async signIn(): Promise<boolean> {
    try {
      const res = await fetch(API.checkIn, { ...FETCH_OPTS, method: "POST" });
      const data = await res.json();
      log(`${LOG} Check-in API response:`, data);
      if (data && data.randomMoemoepoints !== undefined) {
        log(
          `${LOG} Check-in successful, +${data.randomMoemoepoints} moemoepoints`,
        );
        return true;
      }
      log(`${LOG} Already signed in (API)`);
      return true;
    } catch (e) {
      log(`${LOG} API sign-in failed, fallback to DOM: ${e}`);
    }

    const menuItem = document.querySelector(SELECTORS.checkinMenuItem);
    if (!menuItem) {
      log(`${LOG} Sign-in failed: menu item not found`);
      return false;
    }

    try {
      log(`${LOG} Clicking check-in menu item`);
      clickElement(menuItem);
      return true;
    } catch (e) {
      log(`${LOG} Sign-in click error: ${e}`);
      return false;
    }
  },
};
