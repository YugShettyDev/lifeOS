import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { Drawer } from "../ui/Drawer";
import { ColorPicker } from "../ui/ColorPicker";

export function CategoryManagerModal() {
  const {
    data,
    categoryModalOpen,
    setCategoryModalOpen,
    addCategory,
    updateCategory,
    deleteCategory,
    resolvedColors,
  } = useApp();

  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(resolvedColors.accent);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addCategory(newName, newColor);
    setNewName("");
  };

  return (
    <Drawer
      open={categoryModalOpen}
      onClose={() => setCategoryModalOpen(false)}
      title="Category Manager"
      subtitle="Zero preset lock-in. Add, rename, recolor with live HEX, or delete any category anytime."
    >
      <div className="flex flex-col gap-4">
        <form
          onSubmit={handleAdd}
          className="flex flex-col gap-2.5 rounded-xl border border-borderline bg-elevated/45 p-3.5"
        >
          <span className="text-xs font-semibold text-ink">Create New Category</span>
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Health, Writing, ML..."
              className="min-w-[140px] flex-1 rounded-lg border border-borderline bg-card px-3 py-1.5 text-xs text-ink outline-none focus:border-accent"
            />
            <ColorPicker value={newColor} onChange={setNewColor} compact />
            <button
              type="submit"
              className="flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-canvas hover:brightness-105"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>
        </form>

        <div className="flex flex-col gap-2">
          {data.categories.length === 0 ? (
            <p className="rounded-xl border border-dashed border-borderline p-5 text-center text-xs text-muted">
              No categories yet. Add your first one above.
            </p>
          ) : (
            data.categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center gap-2 rounded-xl border border-borderline/80 bg-elevated/40 px-3 py-2"
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                <input
                  value={cat.name}
                  onChange={(e) => updateCategory(cat.id, { name: e.target.value })}
                  className="min-w-0 flex-1 bg-transparent text-xs font-medium text-ink outline-none focus:text-accent"
                />
                <ColorPicker
                  value={cat.color}
                  onChange={(hex) => updateCategory(cat.id, { color: hex })}
                  compact
                />
                <button
                  type="button"
                  onClick={() => deleteCategory(cat.id)}
                  className="rounded-lg p-1.5 text-muted hover:bg-danger/15 hover:text-danger"
                  title="Delete category"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </Drawer>
  );
}
