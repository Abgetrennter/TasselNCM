import type {
  CornerMode,
  CornerResult,
  ExternalModuleManifest,
  FileDialogOptions,
  FileDialogResult,
  RegisteredMediaResult,
  TasselBootstrap,
  TasselMeta,
} from "./types";

export class TasselBridge {
  private readonly baseUrl: string;
  private readonly token: string;

  constructor(bootstrap: Pick<TasselBootstrap, "port" | "token">) {
    this.baseUrl = `http://127.0.0.1:${bootstrap.port}`;
    this.token = bootstrap.token;
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set("X-Tassel-Token", this.token);
    if (init.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers,
    });
    if (!res.ok) {
      throw new Error(`Tassel API ${init.method ?? "GET"} ${path} failed: ${res.status}`);
    }
    return (await res.json()) as T;
  }

  getMeta(): Promise<TasselMeta> {
    return this.request<TasselMeta>("/api/meta");
  }

  getConfig(): Promise<Record<string, Record<string, unknown>>> {
    return this.request<Record<string, Record<string, unknown>>>("/api/config");
  }

  async putModuleConfig(
    moduleId: string,
    config: Record<string, unknown>,
  ): Promise<void> {
    await this.request(`/api/config/${encodeURIComponent(moduleId)}`, {
      method: "PUT",
      body: JSON.stringify(config),
    });
  }

  setWindowCorner(mode: CornerMode): Promise<CornerResult> {
    return this.request<CornerResult>("/api/window/corner", {
      method: "POST",
      body: JSON.stringify({ mode }),
    });
  }

  openFileDialog(options: FileDialogOptions = {}): Promise<FileDialogResult> {
    return this.request<FileDialogResult>("/api/dialog/open-file", {
      method: "POST",
      body: JSON.stringify(options),
    });
  }

  registerMedia(localPath: string): Promise<RegisteredMediaResult> {
    return this.request<RegisteredMediaResult>("/api/media/register", {
      method: "POST",
      body: JSON.stringify({ path: localPath }),
    });
  }

  async listExternalModules(): Promise<ExternalModuleManifest[]> {
    const data = await this.request<{ modules: ExternalModuleManifest[] }>(
      "/api/modules",
    );
    return Array.isArray(data.modules) ? data.modules : [];
  }

  async fetchExternalModuleText(moduleId: string, relPath: string): Promise<string> {
    const safeRel = relPath
      .replace(/^\/+/, "")
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/");
    const res = await fetch(
      `${this.baseUrl}/api/modules/${encodeURIComponent(moduleId)}/${safeRel}`,
      {
        headers: {
          "X-Tassel-Token": this.token,
        },
        cache: "no-store",
      },
    );
    if (!res.ok) {
      throw new Error(
        `Failed to fetch external module asset ${moduleId}/${relPath}: ${res.status}`,
      );
    }
    return res.text();
  }

  async sendLog(
    level: "INFO" | "WARN" | "ERROR",
    tag: string,
    message: string,
  ): Promise<void> {
    try {
      await this.request("/api/log", {
        method: "POST",
        body: JSON.stringify({ level, tag, message }),
      });
    } catch {
      // Avoid cascading errors when logging fails.
    }
  }
}
