import React from "react";
import { Search, MoreVertical, Mic, Paperclip, Send, Smile, PlusIcon, X,Check, Undo  } from "lucide-react";
import { GrAttachment } from "react-icons/gr";
import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://127.0.0.1:8000/todos";


export default function HomePage({ open }) {

  const themeColor = '#1b84fa';

  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState("");

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const res = await axios.get(API_URL);

      // sort here: incomplete first, completed last
      const sortedTodos = res.data.sort((a, b) => {
        if (a.completed === b.completed) return 0;
        return a.completed ? 1 : -1; // true → move down
      });

      setTodos(sortedTodos);
    } catch (err) {
      console.error("Error fetching todos:", err);
    }
  };

  const addTodo = async () => {
    if (!newTodo.trim()) return;
    const todo = { id: Date.now(), title: newTodo, completed: false };
    try {
      await axios.post(API_URL, todo);
      setNewTodo("");
      fetchTodos();
    } catch (err) {
      console.error("Error adding todo:", err);
    }
  };

  const toggleTodo = async (todo) => {
    try {
      await axios.put(`${API_URL}/${todo.id}`, {
        ...todo,
        completed: !todo.completed,
      });
      fetchTodos();
    } catch (err) {
      console.error("Error updating todo:", err);
    }
  };

  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchTodos();
    } catch (err) {
      console.error("Error deleting todo:", err);
    }
  };

  return (
    <div
      className="flex flex-col flex-wrap overflow-y-auto max-h-[550px] justify-center transition-all duration-300 p-3"
      style={{ height: "calc(100vh - 4rem)" }}
    >
      <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(350px,1fr))] gap-4 h-[100%]">
        {/* Left Sidebar (Inbox) */}
        <aside className="flex flex-col h-[100%] max-h-[93%] p-2 min-w-[300px]">
          <div className="flex gap-3 items-center font-semibold text-gray-700 mb-3 shadow-orange-100">
            Inbox{" "}
            <span className="flex items-center w-fit text-[10px] text-white bg-blue-400 px-2 py-1 rounded-full">
              2 New
            </span>
          </div>
          <div className="pb-6">
            <div className="relative px-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                className="w-[99%] pl-9 pr-3 py-2 text-sm rounded-full bg-white shadow-[0px_0px_5px_rgba(0,0,0,0.5)]"
              />
            </div>
          </div>
          <div className="w-[99%] m-auto px-3 py-3 flex-1 overflow-y-auto bg-white h-[93%] rounded-2xl shadow-[0px_0px_5px_rgba(0,0,0,0.5)]">
            {[
              "Marvin McKinney",
              "Jacob Jones",
              "Leslie Alexander",
              "Eleanor Pena",
              "Kathryn Murphy",
              "Wade Warren",
            ].map((name, i) => (
              <div
                key={i}
                className={`px-4 py-3 flex items-center gap-3 mt-2 mb-2 cursor-pointer ${name === "Leslie Alexander"
                  ? "bg-blue-600 text-white rounded-full"
                  : "hover:bg-blue-50 rounded-full"
                  }`}
              >
                <img
                  src={`https://randomuser.me/api/portraits/${i % 2 === 0 ? "men" : "women"
                    }/${i + 10}.jpg`}
                  alt=""
                  className="w-10 h-10 rounded-full"
                />
                <div className="flex-1">
                  <div className="font-medium">{name}</div>
                  <div className="text-xs truncate">
                    Lorem ipsum dolor sit amet.
                  </div>
                </div>
                <span className="text-xs text-gray-400">5m</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Chat Window */}
        <main className="min-w-[300px] flex flex-col max-h-[93%] h-[100%] gap-3 shadow-[0px_0px_5px_rgba(0,0,0,0.5)] p-2 rounded-2xl box-border ">
          {/* Chat Header */}
          <div className="h-18 mb-6 flex items-center justify-between px-4 bg-white  border-none rounded-lg">
            <div className="flex items-center gap-3">
              <img
                src="https://randomuser.me/api/portraits/women/44.jpg"
                alt=""
                className="w-10 h-10 rounded-full"
              />
              <div>
                <div className="font-semibold">Leslie Alexander</div>
                <div className="text-xs text-gray-500">Web Designer</div>
              </div>
            </div>
            <MoreVertical className="w-5 h-5 text-gray-500" />
          </div>

          {/* Messages */}
          <div className="flex-1 p-4 bg-white h-[83%] box-border overflow-hidden space-y-4 mt-3 rounded-lg relative">
            <div className="text-center text-xs text-gray-400 mb-6">
              <div className="px-2 py-1 m-auto bg-[#dfe3e7] text-gray rounded-full w-fit">
                August 21
              </div>
            </div>
            <div className="flex gap-2">
              <img
                src="https://randomuser.me/api/portraits/women/44.jpg"
                className="w-8 h-8 rounded-full"
                alt=""
              />
              <div className="bg-blue-100 text-gray-700 px-3 py-2 rounded-lg max-w-sm">
                Lorem ipsum dolor sit amet consectetur adipisicing elit.
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <div className="bg-blue-600 text-white px-3 py-2 rounded-lg max-w-sm">
                Reply message from user.
              </div>
              <img
                src="https://randomuser.me/api/portraits/men/32.jpg"
                className="w-8 h-8 rounded-full"
                alt=""
              />
            </div>
            <div className="text-center t-6 text-xs text-gray-400 mt-6 relative">
              <div className="px-2 py-1 m-auto bg-[#dfe3e7] text-gray rounded-full w-fit">
                August 21
              </div>
            </div>
            {/* Input Box */}
            <div className="h-16 bg-white w-[99%] flex items-center px-4 gap-3 absolute bottom-0">
              <input
                type="text"
                placeholder="Write a message..."
                className="flex-1 w-[80%] border rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <GrAttachment className="w-5 h-5 text-gray-500 cursor-pointer absolute left-57" />
              <Smile className="w-5 h-5 text-gray-500 cursor-pointer absolute left-65" />

              <button className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-900" style={{ backgroundColor: "#1b84fa" }}>
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </main>

        {/* Right Sidebar (Profile + Recent) */}
        <aside className="min-w-[300px] bg-[#ffffff] max-h-[93%] min-h[650px] overflow-y-auto h-[100%] rounded-md shadow-[0px_0px_5px_rgba(0,0,0,0.5)] ">
          <div className="p-6 flex flex-col items-center">
            <img
              src="https://randomuser.me/api/portraits/women/44.jpg"
              alt=""
              className="w-20 h-20 rounded-full"
            />
            <div className="mt-3 font-semibold">Leslie Alexander</div>
            <div className="text-sm text-gray-500">Web Designer</div>
          </div>
          <div className="max-h-[440px] h-scree flex flex-col items-center p-6">
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                placeholder="Add new task..."
                className="px-3 border py-2 rounded-full shadow w-75"
                style={{ border: '1px solid #1b84fa' }}
              />
              <button
                onClick={addTodo}
                className="text-white shadow hover:bg-blue-600 relative p-5"
                style={{backgroundColor:themeColor,  borderRadius:'50px'}}
              >
               <PlusIcon className="w-5 h-5 absolute top-1/4 left-1/4"/>
              </button>
            </div>

            <ul className="w-full max-w-md h-full max-h-[400px] overflow-y-auto flex flex-col items-center py-2 gap-2">
              {todos.map((todo) => (
                <li
                  key={todo.id}
                  className="w-80 flex justify-between items-center bg-white p-3 mb-2 rounded-tl-2xl rounded-tr-2xl rounded-bl-2xl shadow-[0px_0px_5px_rgba(0,0,0,0.5)]"
                >
                  <span
                    className={`${todo.completed ? "line-through text-gray-400" : ""
                      }`}
                  >
                    {todo.title}
                  </span>

                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleTodo(todo)}
                      className="text-white shadow relative p-2 flex justify-center"
                      style={{
                        backgroundColor: todo.completed ? "#A4D7F9" : "#046A35",
                        borderRadius:'10px', width:'60px'
                      }}
                    >
                      {todo.completed ? <Undo className="w-5 h-5"/> : <Check className="w-5 h-5"/>}
                  </button>

                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="text-white relative shadow-[0px_0px_4px_[#A73233]] flex justify-center items-center"
                    style={{backgroundColor:"#0B3771" ,borderRadius: '50px', padding: '0px 8px'}}

                  >
                    <X className="w-5 h-5"/>
                  </button>
                </div>
                </li>
              ))}
          </ul>
      </div>
    </aside>
      </div >
    </div >
  );
}
