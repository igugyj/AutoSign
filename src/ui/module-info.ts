import { STRINGS } from "../i18n";
import { getModules } from "../core/registry";
import type { SiteModule } from "../core/types";

function matchToUrl(pattern: string): string {
  return pattern.replace(/\*.*$/, "");
}

function createModuleCard(mod: SiteModule): HTMLElement {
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
  } else {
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
      } else {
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
    const expanded =
      detail.style.maxHeight !== "0px" && detail.style.maxHeight !== "";
    if (expanded) {
      detail.style.maxHeight = "0px";
      toggle.textContent = STRINGS.moduleInfo.toggleOpen;
    } else {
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

export function createModulesContent(): DocumentFragment {
  const frag = document.createDocumentFragment();
  const modules = getModules();

  if (modules.length === 0) {
    const empty = document.createElement("div");
    empty.style.cssText =
      "padding: 32px 20px; text-align: center; color: #999; font-size: 13px;";
    empty.textContent = STRINGS.moduleInfo.empty;
    frag.appendChild(empty);
  } else {
    modules.forEach((mod) => {
      frag.appendChild(createModuleCard(mod));
    });
  }

  return frag;
}
