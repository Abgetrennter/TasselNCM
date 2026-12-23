import type { TasselBridge } from "../bridge";
import type { ModuleHost } from "../module-host";
import type { ConfigFieldSchema, RegisteredModuleSnapshot } from "../types";

const PANEL_CSS = `
:host {
  all: initial;
  font-family: "Segoe UI Variable", "Segoe UI", "Microsoft YaHei UI", sans-serif;
  color: #f3f4f6;
}
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 2147483640;
  background: rgba(10, 12, 18, 0.42);
  backdrop-filter: blur(8px);
  display: flex;
  justify-content: flex-end;
  opacity: 0;
  pointer-events: none;
  transition: opacity 160ms ease, background 160ms ease;
}
.backdrop.open {
  opacity: 1;
  pointer-events: auto;
}
.backdrop.clear {
  background: transparent;
  backdrop-filter: none;
  pointer-events: none;
}
.drawer {
  width: 420px;
  max-width: 92vw;
  height: 100%;
  background: rgba(24, 26, 34, 0.92);
  border-left: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: -16px 0 48px rgba(0, 0, 0, 0.45);
  display: flex;
  flex-direction: column;
  transform: translateX(24px);
  transition: transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1), background 160ms ease;
}
.backdrop.clear .drawer {
  pointer-events: auto;
  background: rgba(18, 20, 28, 0.94);
  backdrop-filter: blur(16px);
}
.backdrop.open .drawer {
  transform: translateX(0);
}
header {
  padding: 18px 20px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.brand {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.brand-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.2px;
}
.badge {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(var(--tassel-md3-primary-rgb, 236, 65, 65), 0.2);
  color: var(--tassel-md3-primary, #ff8e8e);
  border: 1px solid rgba(var(--tassel-md3-primary-rgb, 236, 65, 65), 0.35);
}
.ext-badge {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(var(--tassel-md3-primary-rgb, 99, 102, 241), 0.2);
  color: var(--tassel-md3-primary, #c7d2fe);
  border: 1px solid rgba(var(--tassel-md3-primary-rgb, 99, 102, 241), 0.35);
  flex-shrink: 0;
}
.brand-sub {
  font-size: 12px;
  color: rgba(229, 231, 235, 0.62);
}
.header-actions {
  display: flex;
  gap: 8px;
}
button.btn {
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.07);
  color: #f3f4f6;
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 8px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background 120ms ease, border-color 120ms ease;
}
button.btn:hover {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.24);
}
button.btn.active {
  background: rgba(236, 65, 65, 0.28);
  border-color: rgba(236, 65, 65, 0.65);
  color: #fff;
}
main {
  flex: 1;
  overflow-y: auto;
  padding: 14px 16px 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 12px;
  padding: 14px 14px 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.card-title {
  font-size: 14px;
  font-weight: 600;
  color: #f9fafb;
  display: flex;
  align-items: center;
  gap: 6px;
}
.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #6b7280;
}
.status-dot.active {
  background: #34d399;
  box-shadow: 0 0 8px rgba(52, 211, 153, 0.6);
}
.card-desc {
  font-size: 12px;
  color: rgba(229, 231, 235, 0.65);
  line-height: 1.45;
  margin-top: 2px;
}
.error-banner {
  font-size: 11px;
  color: #fca5a5;
  background: rgba(185, 28, 28, 0.22);
  border: 1px solid rgba(248, 113, 113, 0.3);
  border-radius: 6px;
  padding: 6px 8px;
}
.fields {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}
.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.field-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.field label {
  font-size: 12px;
  color: rgba(243, 244, 246, 0.88);
}
.field-val {
  font-size: 11px;
  color: rgba(229, 231, 235, 0.68);
  font-variant-numeric: tabular-nums;
}
select, input[type="text"] {
  width: 100%;
  box-sizing: border-box;
  background: rgba(0, 0, 0, 0.28);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #f9fafb;
  border-radius: 7px;
  padding: 6px 8px;
  font-size: 12px;
  outline: none;
}
select:focus, input[type="text"]:focus {
  border-color: rgba(236, 65, 65, 0.7);
}
input[type="range"] {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
  outline: none;
  cursor: pointer;
}
input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #ec4141;
  border: 2px solid #f9fafb;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
  cursor: pointer;
}
input[type="color"] {
  width: 36px;
  height: 24px;
  border: none;
  border-radius: 5px;
  background: transparent;
  cursor: pointer;
}
.file-row {
  display: flex;
  gap: 6px;
}
.switch {
  position: relative;
  display: inline-block;
  width: 38px;
  height: 22px;
  flex-shrink: 0;
}
.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}
.slider {
  position: absolute;
  inset: 0;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.18);
  border-radius: 999px;
  transition: background 140ms ease;
}
.slider::before {
  content: "";
  position: absolute;
  width: 16px;
  height: 16px;
  left: 3px;
  top: 3px;
  border-radius: 50%;
  background: #fff;
  transition: transform 140ms ease;
}
.switch input:checked + .slider {
  background: #ec4141;
}
.switch input:checked + .slider::before {
  transform: translateX(16px);
}
footer {
  padding: 10px 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 11px;
  color: rgba(229, 231, 235, 0.52);
  display: flex;
  justify-content: space-between;
}
`;

export interface SettingsPanelOptions {
  version: string;
  ncmVersion: string;
  host: ModuleHost;
  bridge: TasselBridge;
}

export class SettingsPanel {
  private readonly host: ModuleHost;
  private readonly bridge: TasselBridge;
  private readonly rootEl: HTMLDivElement;
  private readonly shadow: ShadowRoot;
  private readonly backdrop: HTMLDivElement;
  private readonly listEl: HTMLElement;
  private readonly previewBtn: HTMLButtonElement;
  private isOpen = false;
  private previewClear = false;

  constructor(options: SettingsPanelOptions) {
    this.host = options.host;
    this.bridge = options.bridge;

    const existing = document.getElementById("tassel-ui-root");
    if (existing) {
      existing.remove();
    }

    this.rootEl = document.createElement("div");
    this.rootEl.id = "tassel-ui-root";
    this.shadow = this.rootEl.attachShadow({ mode: "open" });

    const style = document.createElement("style");
    style.textContent = PANEL_CSS;

    this.backdrop = document.createElement("div");
    this.backdrop.className = "backdrop";
    this.backdrop.addEventListener("click", (e) => {
      if (e.target === this.backdrop) {
        this.close();
      }
    });

    const drawer = document.createElement("div");
    drawer.className = "drawer";

    const header = document.createElement("header");
    header.innerHTML = `
      <div class="brand">
        <div class="brand-title">
          <span>TasselNCM</span>
          <span class="badge">v${options.version}</span>
        </div>
        <div class="brand-sub">NCM ${options.ncmVersion} · 运行时控制台</div>
      </div>
    `;
    const actions = document.createElement("div");
    actions.className = "header-actions";

    this.previewBtn = document.createElement("button");
    this.previewBtn.className = "btn";
    this.previewBtn.title = "隐藏背景模糊以便实时查看网易云界面效果";
    this.previewBtn.textContent = "透视";
    this.previewBtn.addEventListener("click", () => {
      this.setPreviewClear(!this.previewClear);
    });

    const reloadBtn = document.createElement("button");
    reloadBtn.className = "btn";
    reloadBtn.textContent = "热重载";
    reloadBtn.title = "重新扫描并热加载外部模块";
    reloadBtn.addEventListener("click", () => {
      reloadBtn.textContent = "重载中...";
      reloadBtn.disabled = true;
      void this.host.reloadExternalModules()
        .then(() => {
          reloadBtn.textContent = "已重载";
          setTimeout(() => {
            reloadBtn.textContent = "热重载";
            reloadBtn.disabled = false;
          }, 900);
        })
        .catch(() => {
          reloadBtn.textContent = "失败";
          setTimeout(() => {
            reloadBtn.textContent = "热重载";
            reloadBtn.disabled = false;
          }, 1200);
        });
    });

    const closeBtn = document.createElement("button");
    closeBtn.className = "btn";
    closeBtn.textContent = "关闭";
    closeBtn.addEventListener("click", () => this.close());

    actions.append(this.previewBtn, reloadBtn, closeBtn);
    header.append(actions);

    this.listEl = document.createElement("main");

    const footer = document.createElement("footer");
    footer.innerHTML = `<span>快捷键：Ctrl + Shift + T</span><span>Esc 关闭</span>`;

    drawer.append(header, this.listEl, footer);
    this.backdrop.append(drawer);
    this.shadow.append(style, this.backdrop);
    document.body.append(this.rootEl);

    this.host.onChange(() => {
      if (this.isOpen) {
        this.render();
      }
    });

    window.addEventListener("keydown", (e) => {
      if (e.ctrlKey && e.shiftKey && e.code === "KeyT") {
        e.preventDefault();
        this.toggle();
      } else if (e.key === "Escape" && this.isOpen) {
        this.close();
      }
    });
  }

  open(): void {
    this.isOpen = true;
    this.render();
    this.backdrop.classList.add("open");
  }

  close(): void {
    this.isOpen = false;
    this.backdrop.classList.remove("open");
  }

  toggle(): void {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  setPreviewClear(clear: boolean): void {
    this.previewClear = clear;
    this.backdrop.classList.toggle("clear", clear);
    this.previewBtn.classList.toggle("active", clear);
  }

  private render(): void {
    const modules = this.host.listRegisteredModules();
    this.listEl.replaceChildren(...modules.map((m) => this.renderCard(m)));
  }

  private renderCard(mod: RegisteredModuleSnapshot): HTMLElement {
    const card = document.createElement("section");
    card.className = "card";

    const head = document.createElement("div");
    head.className = "card-head";

    const info = document.createElement("div");
    const title = document.createElement("div");
    title.className = "card-title";
    const dot = document.createElement("span");
    dot.className = mod.active ? "status-dot active" : "status-dot";
    const nameSpan = document.createElement("span");
    nameSpan.textContent = mod.name;
    title.append(dot, nameSpan);
    if (mod.isExternal) {
      const extBadge = document.createElement("span");
      extBadge.className = "ext-badge";
      extBadge.textContent = "外部";
      title.append(extBadge);
    }

    const desc = document.createElement("div");
    desc.className = "card-desc";
    desc.textContent = mod.description;
    info.append(title, desc);

    const toggleLabel = document.createElement("label");
    toggleLabel.className = "switch";
    const toggleInput = document.createElement("input");
    toggleInput.type = "checkbox";
    toggleInput.checked = mod.enabled;
    toggleInput.addEventListener("change", () => {
      void this.host.setModuleEnabled(mod.id, toggleInput.checked);
    });
    const slider = document.createElement("span");
    slider.className = "slider";
    toggleLabel.append(toggleInput, slider);

    head.append(info, toggleLabel);
    card.append(head);

    if (mod.error) {
      const err = document.createElement("div");
      err.className = "error-banner";
      err.textContent = `错误：${mod.error}`;
      card.append(err);
    }

    if (mod.configSchema.length > 0) {
      const fields = document.createElement("div");
      fields.className = "fields";
      for (const field of mod.configSchema) {
        fields.append(this.renderField(mod, field));
      }
      card.append(fields);
    }

    return card;
  }

  private renderField(
    mod: RegisteredModuleSnapshot,
    field: ConfigFieldSchema,
  ): HTMLElement {
    const wrap = document.createElement("div");
    wrap.className = "field";
    const current = mod.config[field.key];

    if (field.type === "boolean") {
      const row = document.createElement("div");
      row.className = "field-row";
      const label = document.createElement("label");
      label.textContent = field.label;

      const sw = document.createElement("label");
      sw.className = "switch";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = Boolean(current);
      input.addEventListener("change", () => {
        void this.host.setModuleConfig(mod.id, { [field.key]: input.checked });
      });
      const slider = document.createElement("span");
      slider.className = "slider";
      sw.append(input, slider);
      row.append(label, sw);
      wrap.append(row);
      return wrap;
    }

    if (field.type === "select") {
      const label = document.createElement("label");
      label.textContent = field.label;
      const select = document.createElement("select");
      for (const opt of field.options) {
        const el = document.createElement("option");
        el.value = opt.value;
        el.textContent = opt.label;
        if (String(current ?? "") === opt.value) {
          el.selected = true;
        }
        select.append(el);
      }
      select.addEventListener("change", () => {
        void this.host.setModuleConfig(mod.id, { [field.key]: select.value });
      });
      wrap.append(label, select);
      return wrap;
    }

    if (field.type === "number") {
      const row = document.createElement("div");
      row.className = "field-row";
      const label = document.createElement("label");
      label.textContent = field.label;
      const valText = document.createElement("span");
      valText.className = "field-val";
      const numVal = typeof current === "number" ? current : field.min;
      valText.textContent = `${numVal}${field.unit ?? ""}`;
      row.append(label, valText);

      const range = document.createElement("input");
      range.type = "range";
      range.min = String(field.min);
      range.max = String(field.max);
      range.step = String(field.step ?? 0.05);
      range.value = String(numVal);
      range.addEventListener("input", () => {
        valText.textContent = `${range.value}${field.unit ?? ""}`;
      });
      range.addEventListener("change", () => {
        void this.host.setModuleConfig(mod.id, {
          [field.key]: Number(range.value),
        });
      });
      wrap.append(row, range);
      return wrap;
    }

    if (field.type === "color") {
      const row = document.createElement("div");
      row.className = "field-row";
      const label = document.createElement("label");
      label.textContent = field.label;
      const input = document.createElement("input");
      input.type = "color";
      input.value = typeof current === "string" && current ? current : "#ec4141";
      input.addEventListener("change", () => {
        void this.host.setModuleConfig(mod.id, { [field.key]: input.value });
      });
      row.append(label, input);
      wrap.append(row);
      return wrap;
    }

    if (field.type === "file") {
      const label = document.createElement("label");
      label.textContent = field.label;
      const row = document.createElement("div");
      row.className = "file-row";
      const input = document.createElement("input");
      input.type = "text";
      input.value = typeof current === "string" ? current : "";
      input.placeholder = "选择本地文件...";
      input.addEventListener("change", () => {
        void this.host.setModuleConfig(mod.id, {
          [field.key]: input.value.trim(),
        });
      });
      const pickBtn = document.createElement("button");
      pickBtn.className = "btn";
      pickBtn.textContent = "浏览";
      pickBtn.addEventListener("click", () => {
        void this.bridge
          .openFileDialog({
            title: field.dialogTitle ?? field.label,
            filters: field.filters,
          })
          .then((res) => {
            if (!res.cancelled && res.path) {
              input.value = res.path;
              void this.host.setModuleConfig(mod.id, {
                [field.key]: res.path,
              });
            }
          });
      });
      row.append(input, pickBtn);
      wrap.append(label, row);
      return wrap;
    }

    const label = document.createElement("label");
    label.textContent = field.label;
    const input = document.createElement("input");
    input.type = "text";
    input.value = typeof current === "string" ? current : "";
    input.placeholder = field.placeholder ?? "";
    input.addEventListener("change", () => {
      void this.host.setModuleConfig(mod.id, { [field.key]: input.value });
    });
    wrap.append(label, input);
    return wrap;
  }
}
