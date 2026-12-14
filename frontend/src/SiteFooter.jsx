import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Phone, Mail } from "lucide-react";
import "./SiteFooter.css";

/* Shared footer shown on every page.
   Change contact details here once and they update everywhere. */
const CONTACT = {
  address: "Bengaluru, Karnataka, India",
  phone: "+91 98765 43210",
  email: "infor@alchmi.com"
};

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div className="footer-logo">
          <div className="logo-placeholder">
            LOGO
            <br />
            PLACEHOLDER
          </div>
        </div>

        <div className="footer-column">
          <h4>Quick Links</h4>
          <Link to="/">Home</Link>
          <Link to="/">About Us</Link>
          <Link to="/dance-forms">Dance Forms</Link>
          <Link to="/events">Events</Link>
        </div>

        <div className="footer-column" id="academies">
          <h4>Explore</h4>
          <Link to="/artists">Artists</Link>
          <a href="/#academies">Academies</a>
          <a href="/#marketplace">Marketplace</a>
          <a href="/#learn">Knowledge Centre</a>
        </div>

        <div className="footer-column">
          <h4>Contact Us</h4>
          <p><MapPin size={15} /> {CONTACT.address}</p>
          <p><Phone size={15} /> {CONTACT.phone}</p>
          <p><Mail size={15} /> {CONTACT.email}</p>
        </div>

        <div className="footer-column" id="marketplace">
          <h4>Follow Us</h4>
          <div className="social-links">
            <a href="/" aria-label="YouTube">YT</a>
            <a href="/" aria-label="Instagram">IG</a>
            <a href="/" aria-label="Facebook">f</a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026. All Rights Reserved.</span>
        <span>Privacy Policy | Terms of Use | Cancellation &amp; Refunds</span>
      </div>
    </footer>
  );
}