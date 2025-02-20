"use client"

import { useState, useEffect } from "react"
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom"
import reactLogo from "./assets/react.svg"
import viteLogo from "/vite.svg"
import "./App.css"
import axios from "axios"
import Login from "./pages/LoginPage/login"
import RegisterUser from "./pages/RegisterUser/registerUser"
import NewObject from "./pages/NewObject/newObject"

function App() {
  const [count, setCount] = useState(0)
  const [array, setArray] = useState([])
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const fetchAPI = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/categories"); // Updated route
      setArray(response.data);
      console.log(response.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };
  

  useEffect(() => {
    fetchAPI()
  }, []) //This is the line that needed to be updated.  The empty array [] means that the effect will only run once after the component mounts.  If you needed it to run every time a specific state variable changed, you would include that variable in the array.

  const Home = () => (
    <>
      <div>
        <a href="https://vite.dev" target="_blank" rel="noreferrer">
          <img src={viteLogo || "/placeholder.svg"} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank" rel="noreferrer">
          <img src={reactLogo || "/placeholder.svg"} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>count is {count}</button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
        {array.map((fruit, index) => (
          <div key={index}>
            <p> {fruit}</p>
            <br />
          </div>
        ))}
      </div>
      <p className="read-the-docs">Click on the Vite and React logos to learn more</p>
    </>
  )

  return (
    <Router basename="/">
      <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/registerUser" element={<RegisterUser />} />
      <Route path="/newObject" element={<NewObject />} />
      <Route path="/" element={isAuthenticated ? <Home /> : <Navigate to="/login" />} />
      <Route path="*" element={<Navigate to="/" />} />  {/* Catch-all route */}
    </Routes>

    </Router>
  )
}

export default App

