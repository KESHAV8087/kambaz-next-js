"use client";
import { useState } from "react";
import { BsGripVertical } from "react-icons/bs";
import { FaCheckCircle, FaTrash } from "react-icons/fa";
import { FaPencil, FaPlus } from "react-icons/fa6";
import { IoEllipsisVertical } from "react-icons/io5";
import { useModulesStore } from "../../../stores/useModulesStore";
import { useAccountStore } from "../../../stores/useAccountStore";

export default function Modules({ cid }: { cid: string }) {
  const allModules = useModulesStore((state) => state.modules);
  const addModule = useModulesStore((state) => state.addModule);
  const deleteModule = useModulesStore((state) => state.deleteModule);
  const updateModule = useModulesStore((state) => state.updateModule);
  const editModule = useModulesStore((state) => state.editModule);
  const [moduleName, setModuleName] = useState("");
  const canEdit = useAccountStore((state) => state.currentUser?.role === "FACULTY");
  const modules = allModules.filter((module) => module.course === cid);

  return (
    <div>
      {canEdit && (
      <div id="wd-modules-controls" className="flex items-center gap-2 mb-4">
        <input
          id="wd-module-name"
          className="border border-gray-300 rounded px-3 py-2 flex-1"
          placeholder="New module name"
          value={moduleName}
          onChange={(e) => setModuleName(e.target.value)}
        />
        <button
          id="wd-add-module-btn"
          className="flex items-center gap-1 px-3 py-2 bg-red-600 text-white rounded"
          onClick={() => {
            addModule(moduleName || "New Module", cid);
            setModuleName("");
          }}
        >
          <FaPlus /> Module
        </button>
      </div>
      )}

      <ul id="wd-modules" className="list-none p-0 space-y-4">
        {modules.map((module) => (
          <li key={module._id} className="wd-module border border-gray-300 rounded">
            <div className="wd-title flex items-center gap-2 bg-gray-200 font-semibold px-3 py-2 border-b border-gray-300">
              <BsGripVertical className="text-xl" />
              {module.editing ? (
                <input
                  className="border border-gray-300 rounded px-2 py-1 flex-1 font-normal"
                  defaultValue={module.name}
                  onChange={(e) => updateModule({ ...module, name: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") updateModule({ ...module, editing: false });
                  }}
                />
              ) : (
                <span className="flex-1">{module.name}</span>
              )}
              {canEdit && (
              <FaPencil
                className="wd-edit-module text-blue-600 cursor-pointer"
                title="Edit module"
                onClick={() => editModule(module._id)}
              />
              )}
              {canEdit && (
              <FaTrash
                className="wd-delete-module text-red-600 cursor-pointer"
                title="Delete module"
                onClick={() => deleteModule(module._id)}
              />
              )}
              <FaCheckCircle className="text-green-600" />
              <IoEllipsisVertical className="text-xl" />
            </div>
            <ul className="wd-lessons list-none p-0">
              {module.lessons.map((lesson) => (
                <li
                  key={lesson._id}
                  className="wd-lesson flex items-center gap-2 px-6 py-2 border-l-4 border-green-600 border-b border-gray-200 last:border-b-0"
                >
                  <BsGripVertical />
                  <span className="flex-1">{lesson.name}</span>
                  <FaCheckCircle className="text-green-600" />
                  <IoEllipsisVertical />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
