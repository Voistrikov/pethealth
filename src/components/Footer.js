import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react';
import '../styles/ComponentsLayout.css';
import logo from '../assets/logo.png';

const Footer = () => {
  return (
    <footer className="main-footer">
      <div className="footer-container">
        
        {/* Στήλη 1: Brand & Socials */}
        <div className="footer-section brand-section">
          {/* <h3 className="footer-logo">pethealth</h3> */}
          <img src={logo} alt="PetHealth Logo" className="footer-logo" />
          <p className="footer-desc">
            Η ολοκληρωμένη πλατφόρμα για την <br />
            υγεία και την ασφάλεια των αγαπημένων <br />
            μας φίλων.
          </p>
          <div className="social-links">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="social-icon">
              <Facebook size={20} />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="social-icon">
              <Instagram size={20} />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="social-icon">
              <Twitter size={20} />
            </a>
          </div>
        </div>

        {/* Στήλη 2: Γρήγορη Πρόσβαση */}
        <div className="footer-section links-section">
          <h4>Γρήγορη Πρόσβαση</h4>
          <ul className="footer-links">
            <li><Link to="/">Αρχική</Link></li>
            <li><Link to="/vet">Κτηνίατροι</Link></li>
            <li><Link to="/owner">Ιδιοκτήτες</Link></li>
            <li><Link to="/missing-pets">Αγνοούμενα</Link></li>
          </ul>
        </div>

        {/* Στήλη 3: Επικοινωνία */}
        <div className="footer-section contact-section">
          <h4>Επικοινωνία</h4>
          <ul className="contact-list">
            <li>
              <Phone size={18} className="contact-icon" />
              {/* CLICKABLE PHONE NUMBER */}
              <a href="tel:2102102100">210 210 2100</a>
            </li>
            <li>
              <Mail size={18} className="contact-icon" />
              {/* CLICKABLE EMAIL */}
              <a href="mailto:pethealth@uoa.gr">pethealth@uoa.gr</a>
            </li>
            <li>
              <MapPin size={18} className="contact-icon" />
              <span>Αθήνα, Ελλάδα</span>
            </li>
          </ul>
          
          <div className="legal-links">
            <Link to="/terms">Όροι Χρήσης</Link>
            <span className="separator">|</span>
            <Link to="/privacy">Πολιτική Απορρήτου</Link>
          </div>
        </div>

      </div>

      {/* Copyright Bar */}
      <div className="footer-bottom">
        <>&copy; {new Date().getFullYear()} Pethealth. All rights reserved.</>
      </div>
    </footer>
  );
};

export default Footer;