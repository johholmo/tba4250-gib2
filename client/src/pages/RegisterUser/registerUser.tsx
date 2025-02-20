'use client';

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './registerUser.css'; // Using the same CSS file for consistency

const RegisterUser = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Registration attempt', { email, password, confirmPassword });
  };

  return (
    <div className="register-container">
      <div className="register-box">
        <h2 className="register-title">Registrer deg</h2>
        <form onSubmit={handleSubmit} className="register-form">
          <div className="form-group">
            <label htmlFor="email">Epostadresse</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
          <div className="form-group">
            <label htmlFor="confirmPassword">Bekreft passord</label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="register-button">Registrer</button>
        </form>
        <p className="forgot-password">
          Har du allerede en konto? <Link to="/login">Logg inn</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterUser;
