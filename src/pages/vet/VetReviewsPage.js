import React from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/VetNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import '../../styles/SubPages.css';

const VetReviewsPage = () => {
  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={[{ name: "Κτηνίατρος", url: "/vet" }, { name: "οι Αξιολογήσεις μου", url: null }]} />
        <VetNavbar />
      <Footer />
    </div>
  );
};

export default VetReviewsPage;