import React from 'react';
import { Link } from 'react-router-dom';
import './Logo.css';
const Logo = ({ className = '', size = 'medium', showText = true, onClick }) => (
  <Link to="/" className={`roshan-logo roshan-logo--${size} ${className} re-wordmark`} onClick={onClick} aria-label="Roshan Enterprises Home">
    {showText ? <span className="roshan-logo__text"><span className="roshan-logo__title">Roshan</span><span className="roshan-logo__subtitle">ENTERPRISES</span></span> : <span className="re-wordmark-short">Roshan</span>}
  </Link>
);
export default React.memo(Logo);
