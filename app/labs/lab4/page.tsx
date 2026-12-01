import ClickEvent from "./ClickEvent";
import PassingDataOnEvent from "./PassingDataOnEvent";
import PassingFunctions from "./PassingFunctions";
import EventObject from "./EventObject";
import Counter from "./Counter";
import BooleanStateVariables from "./BooleanStateVariables";
import StringStateVariables from "./StringStateVariables";
import DateStateVariable from "./DateStateVariable";
import ObjectStateVariable from "./ObjectStateVariable";
import ArrayStateVariable from "./ArrayStateVariable";
import ParentStateComponent from "./ParentStateComponent";
import UrlEncoding from "./UrlEncoding";
import ZustandCounter from "./zustand/ZustandCounter";
import ZustandTodoList from "./zustand/ZustandTodoList";
import ReduxProvider from "./redux/ReduxProvider";
import ReduxCounter from "./redux/ReduxCounter";
import ReduxTodoList from "./redux/ReduxTodoList";

export default function Lab4() {
  return (
    <div id="wd-lab4">
      <h2>Lab 4</h2>
      <ClickEvent />
      <PassingDataOnEvent />
      <PassingFunctions />
      <EventObject />
      <Counter />
      <BooleanStateVariables />
      <StringStateVariables />
      <DateStateVariable />
      <ObjectStateVariable />
      <ArrayStateVariable />
      <ParentStateComponent />
      <UrlEncoding />
      <ZustandCounter />
      <ZustandTodoList />
      <ReduxProvider>
        <ReduxCounter />
        <ReduxTodoList />
      </ReduxProvider>
    </div>
  );
}
