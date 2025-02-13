"use client"

import { useState, useEffect } from "react"
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom"
import reactLogo from "./assets/react.svg"
import viteLogo from "/vite.svg"
import "./App.css"
import axios from "axios"
import Login from "./pages/LoginPage/login"
import Register from "./pages/Register/register"

function App() {
  const [count, setCount] = useState(0)
  const [array, setArray] = useState([])
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const fetchAPI = async () => {
    const response = await axios.get("http://localhost:8080/api")
    setArray(response.data.fruits)
    console.log(response.data.fruits)
  }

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
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={isAuthenticated ? <Home /> : <Navigate to="/login" />} />
      </Routes>
    </Router>
  )
}

export default App

