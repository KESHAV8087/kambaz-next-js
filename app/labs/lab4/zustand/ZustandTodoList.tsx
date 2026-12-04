"use client";
import { useTodoStore } from "./useTodoStore";
export default function ZustandTodoList() {
  const { todos, todo, setTodo, addTodo, deleteTodo, updateTodo } = useTodoStore();
  return (
    <div id="wd-zustand-todo-list">
      <h3>Zustand Todo List</h3>
      <ul>
        <li>
          <input value={todo.title} onChange={(e) => setTodo({ ...todo, title: e.target.value })} />{" "}
          <button onClick={() => addTodo(todo)} id="wd-zustand-add-todo">Add</button>{" "}
          <button onClick={() => updateTodo(todo)} id="wd-zustand-update-todo">Update</button>
        </li>
        {todos.map((t) => (
          <li key={t.id}>
            {t.title}{" "}
            <button onClick={() => setTodo(t)}>Edit</button>{" "}
            <button onClick={() => deleteTodo(t.id)}>Delete</button>
          </li>
        ))}
      </ul>
      <hr />
    </div>
  );
}
