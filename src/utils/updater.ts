import { isTauriEnvironment } from "./storage";

export interface UpdateCheckResult {
  available: boolean;
  currentVersion: string;
  version?: string;
  date?: string;
  body?: string;
  error?: string;
  unsupportedInBrowser?: boolean;
}

export async function getCurrentAppVersion(): Promise<string> {
  if (!isTauriEnvironment()) return "1.3.0";
  try {
    const { getVersion } = await import("@tauri-apps/api/app");
    return await getVersion();
  } catch {
    return "1.3.0";
  }
}

export async function checkForAppUpdate(): Promise<UpdateCheckResult> {
  const currentVersion = await getCurrentAppVersion();
  if (!isTauriEnvironment()) {
    return {
      available: false,
      currentVersion,
      unsupportedInBrowser: true,
    };
  }

  try {
    const { check } = await import("@tauri-apps/plugin-updater");
    const update = await check();
    if (!update) {
      return { available: false, currentVersion };
    }
    return {
      available: true,
      currentVersion,
      version: update.version,
      date: update.date,
      body: update.body,
    };
  } catch (err) {
    return {
      available: false,
      currentVersion,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function downloadAndInstallUpdate(
  onProgress?: (percent: number | null) => void
): Promise<void> {
  if (!isTauriEnvironment()) {
    throw new Error("In-app updates require the native desktop app.");
  }

  const { check } = await import("@tauri-apps/plugin-updater");
  const { relaunch } = await import("@tauri-apps/plugin-process");

  const update = await check();
  if (!update) {
    throw new Error("No update is currently available.");
  }

  let totalBytes = 0;
  let downloadedBytes = 0;

  await update.downloadAndInstall((event) => {
    if (event.event === "Started") {
      totalBytes = event.data.contentLength ?? 0;
      downloadedBytes = 0;
      onProgress?.(0);
    } else if (event.event === "Progress") {
      downloadedBytes += event.data.chunkLength;
      if (totalBytes > 0) {
        onProgress?.(Math.min(99, Math.round((downloadedBytes / totalBytes) * 100)));
      } else {
        onProgress?.(null);
      }
    } else if (event.event === "Finished") {
      onProgress?.(100);
    }
  });

  await relaunch();
}
