import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import usersData from '../data/users.json';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';
import { useAuth } from '../components/AuthContext'; // 1. Import το Context
import '../styles/LoginPage.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation(); // 2. Initialization του location
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [credentials, setCredentials] = useState({ identifier: '', password: '' });

  // 3. ΛΟΓΙΚΗ BREADCRUMB:
  // Ελέγχουμε αν υπάρχει state από την προηγούμενη σελίδα.
  // Αν υπάρχει, το χρησιμοποιούμε. Αν όχι (π.χ. έγραψε το url μόνος του), βάζουμε κενό array.
  const previousBreadcrumbs = location.state?.breadcrumbTrail || [];

  // Φτιάχνουμε το τελικό path προσθέτοντας την "Σύνδεση" στο τέλος
  const breadcrumbPaths = [
    ...previousBreadcrumbs,
    { name: "Σύνδεση", url: null }
  ];

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.id]: e.target.value });
  };

  const handleLogin = (e) => {
    e.preventDefault();

    // Παίρνουμε τους χρήστες (Mock βάση δεδομένων)
    const users = usersData.users || [];

    // Έλεγχος στοιχείων
    const user = users.find(u =>
      (u.email === credentials.identifier ||
        u.username === credentials.identifier ||
        (u.details && u.details.afm === credentials.identifier)) &&
      u.password === credentials.password
    );

    if (user) {
      // 3. ΕΠΙΤΥΧΙΑ: Καλούμε το login του Context
      // Αυτό θα ενημερώσει ΟΛΗ την εφαρμογή (Header, VetMain) ότι συνδεθήκαμε
      login(user);

      // 4. Ανακατεύθυνση ανάλογα με τον ρόλο
      if (user.role === 'vet') {
        navigate('/vet');
      } else if (user.role === 'owner') {
        navigate('/owner');
      } else {
        navigate('/'); // Fallback
      }
    } else {
      alert("Λάθος στοιχεία σύνδεσης ή ο χρήστης δεν υπάρχει.");
    }
  };

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={breadcrumbPaths} />

      <main className="main-content login-page-content">
        <div className="login-card">
          <h1 className="login-title">Σύνδεση</h1>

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
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              <Link to="/forgot-password" className="forgot-pass-link"> {/* Διόρθωσα και το class -> className */}
                Ξέχασα τον κωδικό μου
              </Link>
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