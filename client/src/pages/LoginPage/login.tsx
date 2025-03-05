'use client';

import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../AuthContext'; // Import authentication context
import './login.css'; // Import the CSS file

const Login = () => {
  const { login } = useContext(AuthContext)!; // Use authentication context
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); // Clear previous errors

    try {
      await login(username, password);
      navigate('/'); // Redirect to home after successful login
    } catch (err: any) {
      setError('Feil brukernavn eller passord.');
    }
  };

  return (
    <div className="container">
      <div className="login-box">
        <h2 className="login-title">Logg inn</h2>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Brukernavn</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Passord</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="error-message">{error}</p>}
          <button type="submit" className="login-button">Logg inn</button>
        </form>
        <p className="register-user">
          <Link to="/registerUser">Registrer ny bruker</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
