"use client";
import { useDispatch, useSelector } from "react-redux";
import { setTodo, addTodo, deleteTodo, updateTodo, type RootState } from "./store";
export default function ReduxTodoList() {
  const { todos, todo } = useSelector((state: RootState) => state.todosReducer);
  const dispatch = useDispatch();
  return (
    <div id="wd-redux-todo-list">
      <h3>Redux Todo List</h3>
      <ul>
        <li>
          <input value={todo.title} onChange={(e) => dispatch(setTodo({ ...todo, title: e.target.value }))} />{" "}
          <button onClick={() => dispatch(addTodo(todo))} id="wd-redux-add-todo">Add</button>{" "}
          <button onClick={() => dispatch(updateTodo(todo))} id="wd-redux-update-todo">Update</button>
        </li>
        {todos.map((t) => (
          <li key={t.id}>
            {t.title}{" "}
            <button onClick={() => dispatch(setTodo(t))}>Edit</button>{" "}
            <button onClick={() => dispatch(deleteTodo(t.id))}>Delete</button>
          </li>
        ))}
      </ul>
      <hr />
    </div>
  );
}
