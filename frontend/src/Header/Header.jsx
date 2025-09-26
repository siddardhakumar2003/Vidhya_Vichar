// Header.js
import React from "react";
import "./Header.css";

function Header({ accessCode }) {
  return (
    <header className="site-header">
      <div className="header-content">
        <h1 className="project-name">VidyaVichar</h1>
        <span className="access-code">Class Access Code: {accessCode}</span>
      </div>
    </header>
  );
}

export default Header;
