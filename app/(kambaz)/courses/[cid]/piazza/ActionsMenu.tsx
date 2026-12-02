"use client";
import { useState } from "react";

export default function ActionsMenu({
  onEdit,
  onDelete,
  label = "Actions",
}: {
  onEdit: () => void;
  onDelete: () => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative inline-block">
      <button type="button" className="wd-pazza-actions text-sm px-2 py-0.5 border border-gray-300 rounded bg-white hover:bg-gray-50"
        aria-expanded={open} onClick={() => setOpen(!open)}>
        {label} ▾
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <ul className="absolute right-0 z-20 mt-1 w-28 bg-white border border-gray-300 rounded shadow text-sm">
            <li>
              <button type="button" className="w-full text-left px-3 py-2 hover:bg-gray-100"
                onClick={() => { setOpen(false); onEdit(); }}>
                Edit
              </button>
            </li>
            <li>
              <button type="button" className="w-full text-left px-3 py-2 text-red-600 hover:bg-gray-100"
                onClick={() => { setOpen(false); onDelete(); }}>
                Delete
              </button>
            </li>
          </ul>
        </>
      )}
    </div>
  );
}
