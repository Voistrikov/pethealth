import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumb from '../components/Breadcrumb';

const RegisterOwnerPage = () => {
  const navigate = useNavigate();

  const location = useLocation(); // 2. Initialization του location

  // Ελέγχουμε αν υπάρχει state από την προηγούμενη σελίδα.
  // Αν υπάρχει, το χρησιμοποιούμε. Αν όχι (π.χ. έγραψε το url μόνος του), βάζουμε κενό array.
  const previousBreadcrumbs = location.state?.breadcrumbTrail || [];

  // Φτιάχνουμε το τελικό path προσθέτοντας την "Σύνδεση" στο τέλος
  const breadcrumbPaths = [
    ...previousBreadcrumbs,
    { name: "Εγγραφή Ιδιοκτήτη", url: null }
  ];

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={breadcrumbPaths} />
      <Footer />
    </div>
  );
};

export default RegisterOwnerPage;