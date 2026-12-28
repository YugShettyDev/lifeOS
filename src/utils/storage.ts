import type { AppData, DataInfo } from "../types";

const LOCAL_STORAGE_KEY = "lifeos-desktop-data-v1";

export function isTauriEnvironment(): boolean {
  return (
    typeof window !== "undefined" &&
    ("__TAURI_INTERNALS__" in window || "__TAURI__" in window)
  );
}

async function tauriInvoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(cmd, args);
}

export async function loadAppData(): Promise<AppData | null> {
  if (isTauriEnvironment()) {
    try {
      const raw = await tauriInvoke<string | null>("load_data");
      if (!raw) return null;
      return JSON.parse(raw) as AppData;
    } catch (err) {
      console.error("Failed to load data from Tauri backend:", err);
      return null;
    }
  }
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AppData;
  } catch {
    return null;
  }
}

export async function saveAppData(data: AppData): Promise<void> {
  const serialized = JSON.stringify(data, null, 2);
  if (isTauriEnvironment()) {
    await tauriInvoke<string>("save_data", { content: serialized });
    return;
  }
  localStorage.setItem(LOCAL_STORAGE_KEY, serialized);
}

export async function getStorageInfo(): Promise<DataInfo | null> {
  if (!isTauriEnvironment()) return null;
  try {
    return await tauriInvoke<DataInfo>("get_data_info");
  } catch (err) {
    console.error("get_data_info failed:", err);
    return null;
  }
}

export async function createManualBackup(): Promise<string> {
  if (!isTauriEnvironment()) {
    throw new Error("Manual file backups require the native Tauri desktop app.");
  }
  return tauriInvoke<string>("create_manual_backup");
}

export async function restoreBackupByName(name: string): Promise<AppData> {
  const raw = await tauriInvoke<string>("restore_backup", { name });
  return JSON.parse(raw) as AppData;
}

export async function openDataFolder(): Promise<void> {
  if (!isTauriEnvironment()) return;
  await tauriInvoke<void>("open_data_folder");
}

export async function exportDataJson(data: AppData): Promise<boolean> {
  const serialized = JSON.stringify(data, null, 2);
  const defaultName = `lifeos-export-${new Date().toISOString().slice(0, 10)}.json`;

  if (isTauriEnvironment()) {
    const { save } = await import("@tauri-apps/plugin-dialog");
    const targetPath = await save({
      defaultPath: defaultName,
      filters: [{ name: "JSON", extensions: ["json"] }],
    });
    if (!targetPath) return false;
    await tauriInvoke<void>("write_export_file", {
      path: targetPath,
      content: serialized,
    });
    return true;
  }

  // Browser fallback download
  const blob = new Blob([serialized], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = defaultName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return true;
}

export async function importDataJson(): Promise<AppData | null> {
  if (isTauriEnvironment()) {
    const { open } = await import("@tauri-apps/plugin-dialog");
    const selected = await open({
      multiple: false,
      filters: [{ name: "JSON", extensions: ["json"] }],
    });
    if (!selected || typeof selected !== "string") return null;
    const raw = await tauriInvoke<string>("read_import_file", { path: selected });
    return JSON.parse(raw) as AppData;
  }

  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          resolve(JSON.parse(String(reader.result)) as AppData);
        } catch {
          resolve(null);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  });
}

export async function sendDesktopNotification(
  title: string,
  body: string,
  enabled = true
): Promise<void> {
  if (!enabled) return;
  if (isTauriEnvironment()) {
    try {
      await tauriInvoke<void>("send_native_notification", { title, body });
      return;
    } catch {
      // fall through to JS plugin / Web Notification
    }
    try {
      const { isPermissionGranted, requestPermission, sendNotification } = await import(
        "@tauri-apps/plugin-notification"
      );
      let granted = await isPermissionGranted();
      if (!granted) {
        const perm = await requestPermission();
        granted = perm === "granted";
      }
      if (granted) {
        sendNotification({ title, body });
      }
    } catch (err) {
      console.warn("Notification failed:", err);
    }
    return;
  }

  if (typeof window !== "undefined" && "Notification" in window) {
    if (Notification.permission === "granted") {
      new Notification(title, { body });
    } else if (Notification.permission !== "denied") {
      Notification.requestPermission().then((perm) => {
        if (perm === "granted") new Notification(title, { body });
      });
    }
  }
}
