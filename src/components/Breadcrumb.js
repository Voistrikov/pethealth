import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react'; 
import '../styles/ComponentsLayout.css';

const Breadcrumb = ({ paths }) => {
  return (
    <div className="breadcrumb-wrapper">
      <div className="breadcrumb-container">
        
        {/* 1. Το Σπιτάκι (Πάντα σταθερό) */}
        <Link to="/" className="breadcrumb-link">
          <Home size={16} />
        </Link>

        {/* 2. Δημιουργία των ενδιάμεσων βημάτων */}
        {paths.map((step, index) => {
          // Ελέγχουμε αν είναι το τελευταίο βήμα
          const isLast = index === paths.length - 1;

          return (
            <React.Fragment key={index}>
              {/* Διαχωριστικό */}
              <span className="breadcrumb-separator">/</span>

              {/* Αν είναι το τελευταίο, είναι απλό κείμενο (bold). 
                  Αν ΔΕΝ είναι το τελευταίο, είναι Link. */}
              {isLast ? (
                <span className="breadcrumb-current">{step.name}</span>
              ) : (
                <Link to={step.url} className="breadcrumb-link">
                  {step.name}
                </Link>
              )}
            </React.Fragment>
          );
        })}
        
      </div>
    </div>
  );
};

export default Breadcrumb;