import React, { useState, useEffect } from 'react';

// --- Main App Component ---
export default function App() {
  // State for the list of all to-dos
  const [todos, setTodos] = useState([]);
  // State for the new task form, now an object to hold all fields
  const [newTask, setNewTask] = useState({
    text: '',
    description: '',
    priority: 'Medium',
    dueDate: '',
  });
  // State for loading and error messages
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // --- Backend API URL ---
  // Replace this with your actual backend URL when you build it
  const API_BASE_URL = 'http://localhost:8000/api/todos';

  // --- Data Fetching Effect ---
  // Runs once when the component mounts to get the initial list of tasks
  useEffect(() => {
    const fetchTodos = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await fetch(API_BASE_URL);
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        setTodos(data);
      } catch (e) {
        setError('Failed to fetch tasks. Is the backend running?');
        console.error("Fetch error:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchTodos();
  }, []);

  // --- Event Handlers ---

  // Handles changes in any of the form inputs
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewTask(prevTask => ({
      ...prevTask,
      [name]: value,
    }));
  };

  // Handles the form submission to add a new task
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.text.trim() || !newTask.dueDate) {
      setError("Task title and due date are required.");
      return;
    }
    setError('');

    const taskToSend = {
      ...newTask,
      completed: false, // New tasks are not completed by default
    };

    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskToSend),
      });

      if (!response.ok) {
        throw new Error('Failed to add the new task');
      }

      const addedTask = await response.json();
      setTodos([...todos, addedTask]);
      // Reset form to initial state
      setNewTask({ text: '', description: '', priority: 'Medium', dueDate: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  // Toggles the 'completed' status of a task
  const toggleComplete = async (id) => {
    const taskToUpdate = todos.find(todo => todo.id === id);
    if (!taskToUpdate) return;

    const updatedTask = { ...taskToUpdate, completed: !taskToUpdate.completed };

    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTask),
      });

      if (!response.ok) throw new Error('Failed to update task status');
      
      const returnedTask = await response.json();
      setTodos(todos.map(todo => (todo.id === id ? returnedTask : todo)));

    } catch (err) {
      setError(err.message);
    }
  };

  // Deletes a task from the list
  const deleteTask = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Failed to delete the task');
      }
      setTodos(todos.filter(todo => todo.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };
  
  // --- Priority Styling Helper ---
  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'High': return 'bg-red-500';
      case 'Medium': return 'bg-yellow-500';
      case 'Low': return 'bg-green-500';
      default: return 'bg-gray-400';
    }
  };

  // --- Render JSX ---
  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            TaskMaster Pro
          </h1>
          <p className="text-gray-400 mt-2">Manage your tasks with more detail and control.</p>
        </header>

        {/* --- Add Task Form --- */}
        <div className="bg-gray-800 p-6 rounded-xl shadow-lg mb-8">
          <h2 className="text-2xl font-bold mb-4">Add a New Task</h2>
          <form onSubmit={handleAddTask} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Task Title */}
            <div className="md:col-span-2">
              <label htmlFor="text" className="block text-sm font-medium text-gray-300 mb-1">Task Title</label>
              <input
                type="text"
                id="text"
                name="text"
                value={newTask.text}
                onChange={handleInputChange}
                className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                placeholder="e.g., Deploy the new feature"
              />
            </div>

            {/* Task Description */}
            <div className="md:col-span-2">
              <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-1">Description</label>
              <textarea
                id="description"
                name="description"
                value={newTask.description}
                onChange={handleInputChange}
                rows="3"
                className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                placeholder="Add more details about the task..."
              ></textarea>
            </div>
            
            {/* Priority */}
            <div>
              <label htmlFor="priority" className="block text-sm font-medium text-gray-300 mb-1">Priority</label>
              <select
                id="priority"
                name="priority"
                value={newTask.priority}
                onChange={handleInputChange}
                className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label htmlFor="dueDate" className="block text-sm font-medium text-gray-300 mb-1">Due Date</label>
              <input
                type="date"
                id="dueDate"
                name="dueDate"
                value={newTask.dueDate}
                onChange={handleInputChange}
                className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>
            
            <button 
              type="submit" 
              className="md:col-span-2 w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-md transition duration-300 shadow-lg"
            >
              Add Task
            </button>
          </form>
        </div>

        {/* --- Error and Loading Display --- */}
        {error && <p className="text-red-400 text-center my-4">{error}</p>}
        {loading && <p className="text-gray-400 text-center my-4">Loading tasks...</p>}

        {/* --- To-Do List Display --- */}
        <div className="space-y-4">
          {todos.map(todo => (
            <div key={todo.id} className={`bg-gray-800 p-5 rounded-lg shadow-md transition-all duration-300 ${todo.completed ? 'opacity-50' : ''}`}>
              <div className="flex items-start justify-between">
                {/* Left side: content */}
                <div className="flex items-start space-x-4">
                    <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => toggleComplete(todo.id)}
                        className="mt-1 h-5 w-5 rounded bg-gray-700 border-gray-600 text-purple-500 focus:ring-purple-600 cursor-pointer"
                    />
                    <div>
                        <p className={`font-bold text-lg ${todo.completed ? 'line-through text-gray-500' : 'text-gray-100'}`}>
                            {todo.text}
                        </p>
                        <p className="text-gray-400 text-sm">{todo.description}</p>
                    </div>
                </div>
                {/* Right side: meta and actions */}
                <div className="flex flex-col items-end space-y-2 flex-shrink-0 ml-4">
                    <div className="flex items-center space-x-2">
                        <span className={`px-3 py-1 text-xs font-semibold text-white rounded-full ${getPriorityClass(todo.priority)}`}>
                            {todo.priority}
                        </span>
                        <button onClick={() => deleteTask(todo.id)} className="text-gray-500 hover:text-red-400 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </div>
                    {todo.dueDate && (
                        <p className="text-xs text-gray-400 bg-gray-700 px-2 py-1 rounded">
                            Due: {new Date(todo.dueDate).toLocaleDateString()}
                        </p>
                    )}
                </div>
              </div>
            </div>
          ))}
        </div>
         {/* Empty State */}
         {!loading && todos.length === 0 && (
            <div className="text-center py-16 px-6 bg-gray-800 rounded-lg">
                <h3 className="text-xl font-semibold text-gray-300">All Clear!</h3>
                <p className="text-gray-500 mt-2">You have no tasks. Add one above to get started.</p>
            </div>
        )}
      </div>
    </div>
  );
}

