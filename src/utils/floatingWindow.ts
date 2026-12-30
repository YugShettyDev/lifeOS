import { isTauriEnvironment } from "./storage";

interface SavedWindowBounds {
  width: number;
  height: number;
  x: number;
  y: number;
}

let savedBounds: SavedWindowBounds | null = null;
let isFloating = false;

export const WIDGET_WIDTH = 304;
export const WIDGET_HEIGHT = 78;

export async function enterNativeFloatingWidget(): Promise<void> {
  if (!isTauriEnvironment() || isFloating) {
    isFloating = true;
    return;
  }
  try {
    const { getCurrentWindow, LogicalSize, PhysicalPosition } = await import(
      "@tauri-apps/api/window"
    );
    const win = getCurrentWindow();

    // Save current full-window bounds so Expand restores cleanly
    try {
      const size = await win.innerSize();
      const pos = await win.outerPosition();
      const scale = await win.scaleFactor();
      savedBounds = {
        width: Math.max(960, Math.round(size.width / scale)),
        height: Math.max(640, Math.round(size.height / scale)),
        x: pos.x,
        y: pos.y,
      };
    } catch {
      savedBounds = { width: 1380, height: 880, x: 120, y: 80 };
    }

    await win.setMinSize(new LogicalSize(240, 68));
    await win.setDecorations(false);
    await win.setResizable(false);
    await win.setAlwaysOnTop(true);
    await win.setSize(new LogicalSize(WIDGET_WIDTH, WIDGET_HEIGHT));

    // Place cleanly near top-right corner of current screen (never off-screen)
    try {
      const scale = await win.scaleFactor();
      const screenW = window.screen.availWidth || 1920;
      const targetX = Math.max(24, Math.round((screenW - WIDGET_WIDTH - 24) * scale));
      const targetY = Math.round(28 * scale);
      await win.setPosition(new PhysicalPosition(targetX, targetY));
    } catch {
      // keep current position if screen metrics unavailable
    }

    isFloating = true;
  } catch (err) {
    console.warn("enterNativeFloatingWidget failed:", err);
  }
}

export async function exitNativeFloatingWidget(): Promise<void> {
  if (!isTauriEnvironment()) {
    isFloating = false;
    return;
  }
  if (!isFloating) return;
  try {
    const { getCurrentWindow, LogicalSize, PhysicalPosition } = await import(
      "@tauri-apps/api/window"
    );
    const win = getCurrentWindow();
    await win.setAlwaysOnTop(false);
    await win.setDecorations(true);
    await win.setResizable(true);
    await win.setMinSize(new LogicalSize(960, 640));

    const restore = savedBounds ?? { width: 1380, height: 880, x: 120, y: 80 };
    await win.setSize(new LogicalSize(restore.width, restore.height));
    try {
      await win.setPosition(new PhysicalPosition(restore.x, restore.y));
    } catch {
      // ignore
    }
    await win.unminimize();
    await win.setFocus();
  } catch (err) {
    console.warn("exitNativeFloatingWidget failed:", err);
  } finally {
    isFloating = false;
  }
}

export async function startNativeWindowDrag(): Promise<void> {
  if (!isTauriEnvironment()) return;
  try {
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    await getCurrentWindow().startDragging();
  } catch {
    // ignore
  }
}

export async function setNativeWindowTitle(title: string): Promise<void> {
  if (typeof document !== "undefined") {
    document.title = title;
  }
  if (!isTauriEnvironment()) return;
  try {
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    await getCurrentWindow().setTitle(title);
  } catch {
    // ignore
  }
}
