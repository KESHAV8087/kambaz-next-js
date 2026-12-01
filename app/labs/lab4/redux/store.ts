import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type Todo = { id: string; title: string };

const counterSlice = createSlice({
  name: "counter",
  initialState: { count: 0 },
  reducers: {
    increment: (state) => {
      state.count += 1;
    },
    decrement: (state) => {
      state.count -= 1;
    },
  },
});

const initialTodos: { todos: Todo[]; todo: Todo } = {
  todos: [
    { id: "1", title: "Learn React" },
    { id: "2", title: "Learn Node" },
    { id: "3", title: "Learn Redux" },
  ],
  todo: { id: "-1", title: "Learn Mongo" },
};

const todosSlice = createSlice({
  name: "todos",
  initialState: initialTodos,
  reducers: {
    setTodo: (state, action: PayloadAction<Todo>) => {
      state.todo = action.payload;
    },
    addTodo: (state, action: PayloadAction<Todo>) => {
      state.todos = [...state.todos, { ...action.payload, id: new Date().getTime().toString() }];
      state.todo = { id: "-1", title: "" };
    },
    deleteTodo: (state, action: PayloadAction<string>) => {
      state.todos = state.todos.filter((t) => t.id !== action.payload);
    },
    updateTodo: (state, action: PayloadAction<Todo>) => {
      state.todos = state.todos.map((t) => (t.id === action.payload.id ? action.payload : t));
      state.todo = { id: "-1", title: "" };
    },
  },
});

export const { increment, decrement } = counterSlice.actions;
export const { setTodo, addTodo, deleteTodo, updateTodo } = todosSlice.actions;

export const store = configureStore({
  reducer: {
    counterReducer: counterSlice.reducer,
    todosReducer: todosSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
