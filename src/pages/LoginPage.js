import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
// DELETE: import usersData from '../data/users.json'; // We don't import the JSON anymore
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
import { useAuth } from '../components/AuthContext';
import '../styles/LoginPage.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [credentials, setCredentials] = useState({ identifier: '', password: '' });
  const [error, setError] = useState(''); // State for error messages

  const previousBreadcrumbs = location.state?.breadcrumbTrail || [];

  const breadcrumbPaths = [
    ...previousBreadcrumbs,
    { name: "Σύνδεση", url: null }
  ];

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.id]: e.target.value });
    setError(''); // Clear error when user types
  };

  const handleLogin = async (e) => { // Make function async
    e.preventDefault();
    setError('');

    try {
      // 1. Fetch users from json-server
      const response = await fetch('http://localhost:5000/users');
      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }
      const users = await response.json();

      // 2. Check credentials
      const user = users.find(u =>
        (u.email === credentials.identifier ||
          u.username === credentials.identifier ||
          u.afm === credentials.identifier) &&
        u.password === credentials.password
      );

      if (user) {
        // 3. Success: Call Context login
        login(user);

        // 4. Redirect based on role
        if (user.role === 'vet') {
          navigate('/vet');
        } else if (user.role === 'owner') {
          navigate('/owner');
        } else {
          navigate('/');
        }
      } else {
        setError("Λάθος στοιχεία σύνδεσης ή ο χρήστης δεν υπάρχει.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Πρόβλημα σύνδεσης με τον server. Βεβαιωθείτε ότι το json-server τρέχει.");
    }
  };

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={breadcrumbPaths} />

      <main className="main-content login-page-content">
        <div className="login-card">
          <h1 className="login-title">Σύνδεση</h1>

          {/* Display Error Message if exists */}
          {error && <div style={{ color: 'red', marginBottom: '15px', textAlign: 'center' }}>{error}</div>}

          <form className="login-form" onSubmit={handleLogin}>

            <div className="form-group">
              <label htmlFor="identifier">Όνομα χρήστη (username) ή email ή ΑΦΜ</label>
              <input
                type="text"
                id="identifier"
                placeholder="Όνομα χρήστη ή email ή ΑΦΜ"
                className="login-input"
                value={credentials.identifier}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Κωδικός (password)</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  placeholder="Κωδικός"
                  className="login-input password-field"
                  value={credentials.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={togglePasswordVisibility}
                >
                  {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                </button>
              </div>

              
              <a 
                href="https://www.youtube.com/watch?v=xvFZjo5PgG0" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="forgot-pass-link"
              >
                Ξέχασα τον κωδικό μου
              </a>
            </div>

            <button type="submit" className="login-submit-btn">
              Σύνδεση
            </button>

          </form>

          <div className="register-links">
            <p>Δεν έχεις λογαριασμό;</p>
            <Link
              to="/register-vet"
              className="reg-link" state={{
                breadcrumbTrail: [
                  { name: "Σύνδεση", url: "/login" }
                ]
              }}>Εγγραφή ως Κτηνίατρος</Link>
            <Link to="/register-owner"
              className="reg-link" state={{
                breadcrumbTrail: [
                  { name: "Σύνδεση", url: "/login" }
                ]
              }}>Εγγραφή ως Ιδιοκτήτης</Link>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default LoginPage;