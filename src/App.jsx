import React from "react";
import { TaskProvider } from "./context/TaskContext";
import Board from "./components/Board";

function App() {
  return (
    <TaskProvider>
      <div className="min-h-screen bg-gradient-to-r from-purple-100 via-pink-100 to-blue-100 p-6">
        <h1 className="text-4xl font-extrabold mb-6 text-center text-gray-800 drop-shadow">
          🚀 Kanban Board
        </h1>
        <Board />
      </div>
    </TaskProvider>
  );
}

export default App;
