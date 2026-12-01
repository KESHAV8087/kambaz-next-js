"use client";
import { useState } from "react";
import { HTTP_SERVER } from "./server";

export default function WorkingWithArrays() {
  const API = `${HTTP_SERVER}/lab5/todos`;
  const [todoId, setTodoId] = useState("1");
  const [todoTitle, setTodoTitle] = useState("NodeJS Task");
  const [todoDescription, setTodoDescription] = useState("Learn Express");
  const [todoCompleted, setTodoCompleted] = useState(false);
  return (
    <div id="wd-working-with-arrays">
      <h3>Working with Arrays</h3>

      <h4>Retrieving Arrays</h4>
      <a id="wd-retrieve-todos" href={API}>Get Todos</a>

      <h4>Retrieving an Item from an Array by ID</h4>
      <input id="wd-todo-id" value={todoId} onChange={(e) => setTodoId(e.target.value)} />{" "}
      <a id="wd-retrieve-todo-by-id" href={`${API}/${todoId}`}>Get Todo by ID</a>

      <h4>Filtering Array Items</h4>
      <a id="wd-retrieve-completed-todos" href={`${API}?completed=true`}>Get Completed Todos</a>

      <h4>Creating new Items in an Array</h4>
      <a id="wd-create-todo" href={`${API}/create`}>Create Todo</a>

      <h4>Removing from an Array</h4>
      <a id="wd-remove-todo" href={`${API}/${todoId}/delete`}>Remove Todo with ID = {todoId}</a>

      <h4>Updating an Item in an Array</h4>
      <input id="wd-todo-title" value={todoTitle} onChange={(e) => setTodoTitle(e.target.value)} />{" "}
      <a id="wd-update-todo-title" href={`${API}/${todoId}/title/${todoTitle}`}>Update Todo Title</a>
      <br />
      <input id="wd-todo-description" value={todoDescription} onChange={(e) => setTodoDescription(e.target.value)} />{" "}
      <a id="wd-update-todo-description" href={`${API}/${todoId}/description/${todoDescription}`}>Update Todo Description</a>
      <br />
      <input id="wd-todo-completed" type="checkbox" checked={todoCompleted} onChange={(e) => setTodoCompleted(e.target.checked)} />{" "}
      <a id="wd-update-todo-completed" href={`${API}/${todoId}/completed/${todoCompleted}`}>Update Todo Completed</a>
      <hr />
    </div>
  );
}
