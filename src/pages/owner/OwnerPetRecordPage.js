import React from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import VetNavbar from '../../components/OwnerNavbar';
import Breadcrumb from '../../components/Breadcrumb';
import '../../styles/SubPages.css';

const OwnerPetRecordPage = () => {

  return (
    <div className="landing-container">
      <Header />
      <Breadcrumb paths={[{ name: "Ιδιοκτήτης", url: "/owner" }, { name: "τα Κατοικίδια μου", url: "/owner/my-pets" }, { name: "Βιβλιάριο Υγείας", url: null }]} />
      <VetNavbar />
      <Footer />
    </div>
  );
};

export default OwnerPetRecordPage;