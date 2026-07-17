import type { SiteModule, SignInStatus, ModuleInfo } from "../../core/types";
import { SELECTORS, API } from "./config";
import { log } from "../../utils/log";

const MODULE_INFO: ModuleInfo = {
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

const LOG = `[AutoSign - ${MODULE_INFO.name}]`;

async function fetchMissionPage(): Promise<Document | null> {
  try {
    const res = await fetch("/mission", { credentials: "same-origin" });
    const html = await res.text();
    return new DOMParser().parseFromString(html, "text/html");
  } catch (e) {
    log(`${LOG} Fetch /mission error: ${e}`);
    return null;
  }
}

function extractDtapi(html: string): Record<string, string> | null {
  const m = html.match(/var\s+dtapi\s*=\s*({[\s\S]*?});/);
  if (!m) return null;
  try {
    return JSON.parse(m[1]);
  } catch {
    return null;
  }
}

export const a3asmrModule: SiteModule = {
  id: "a3asmr",
  match: MODULE_INFO.match,
  info: MODULE_INFO,

  async detect(): Promise<SignInStatus> {
    const doc = await fetchMissionPage();
    if (!doc) return "not_applicable";

    const btn = doc.querySelector(SELECTORS.missionButton);
    if (!btn) {
      const isLoginPage =
        doc.querySelector("#loginform") || doc.querySelector("body.login");
      return isLoginPage ? "not_logged_in" : "not_applicable";
    }

    const cls = btn.className || "";
    const txt = btn.textContent || "";
    if (
      cls.includes("signed") ||
      cls.includes("singed") ||
      txt.includes("已签到")
    ) {
      log(`${LOG} Already signed in today`);
      return "already_done";
    }

    log(`${LOG} Ready to sign in`);
    return "ready";
  },

  async signIn(): Promise<boolean> {
    const res = await fetch("/mission", { credentials: "same-origin" });
    const html = await res.text();

    const dtapi = extractDtapi(html);
    if (!dtapi || !dtapi.rest_url || !dtapi.wp_rest) {
      log(`${LOG} dtapi not found in fetched page`);
      return false;
    }

    const url = `${dtapi.rest_url}${API.endpoint}?_wpnonce=${dtapi.wp_rest}`;

    try {
      const apiRes = await fetch(url, { method: "POST" });
      const data = await apiRes.json();
      log(`${LOG} API response:`, data);

      if (data.success == 1) return true;
      if (data.msg && data.msg.includes("已经签到")) {
        log(`${LOG} Already signed in today (API)`);
        return true;
      }

      log(`${LOG} Sign-in failed: ${data.msg}`);
      return false;
    } catch (e) {
      log(`${LOG} Sign-in network error: ${e}`);
      return false;
    }
  },
};
