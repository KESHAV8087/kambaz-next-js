"use client";
import { useState } from "react";
import { HTTP_SERVER } from "../lab5/server";

type Todo = { _id: string; title: string; completed: boolean };
const TODOS = `${HTTP_SERVER}/lab6/todos`;

async function call<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  return response.json();
}

export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("Keshav's todo");
  const [error, setError] = useState("");

  const run = async (action: () => Promise<void>) => {
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  const findAll = () => run(async () => setTodos(await call<Todo[]>(TODOS)));
  const findCompleted = () => run(async () => setTodos(await call<Todo[]>(`${TODOS}?completed=true`)));
  const create = () => run(async () => {
    const todo = await call<Todo>(TODOS, "POST", { title, completed: false });
    setTodos((list) => [...list, todo]);
  });
  const toggle = (todo: Todo) => run(async () => {
    const updated = await call<Todo>(`${TODOS}/${todo._id}`, "PUT", { completed: !todo.completed });
    setTodos((list) => list.map((t) => (t._id === todo._id ? updated : t)));
  });
  const remove = (todo: Todo) => run(async () => {
    await call(`${TODOS}/${todo._id}`, "DELETE");
    setTodos((list) => list.filter((t) => t._id !== todo._id));
  });

  return (
    <section id="wd-lab6-todos" className="mb-8">
      <h3 className="text-xl font-semibold mb-2">Lab 6 todos (Mongoose CRUD)</h3>
      <div className="flex flex-wrap gap-2 mb-3">
        <button id="wd-lab6-find-all" type="button" onClick={findAll} className="px-3 py-1 rounded bg-gray-200">Find all</button>
        <button id="wd-lab6-find-completed" type="button" onClick={findCompleted} className="px-3 py-1 rounded bg-gray-200">Find completed</button>
        <input id="wd-lab6-todo-title" aria-label="Todo title" value={title} onChange={(e) => setTitle(e.target.value)}
          className="border border-gray-300 rounded px-2 py-1" />
        <button id="wd-lab6-create" type="button" onClick={create} className="px-3 py-1 rounded bg-blue-600 text-white">Create</button>
      </div>
      {error && <p className="text-red-600 mb-2">{error}</p>}
      <ul id="wd-lab6-todo-list" className="divide-y divide-gray-200 border border-gray-200 rounded max-w-xl">
        {todos.map((todo) => (
          <li key={todo._id} className="flex items-center gap-3 px-3 py-2">
            <input type="checkbox" aria-label={`Mark ${todo.title} complete`} checked={todo.completed} onChange={() => toggle(todo)} />
            <span className={todo.completed ? "line-through text-gray-500" : ""}>{todo.title}</span>
            <button type="button" onClick={() => remove(todo)} className="ml-auto px-2 py-0.5 rounded bg-red-600 text-white text-sm">Delete</button>
          </li>
        ))}
        {todos.length === 0 && <li className="px-3 py-2 text-gray-500">No todos loaded.</li>}
      </ul>
    </section>
  );
}
