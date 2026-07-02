import React, { useState, useEffect } from 'react';
import '../styles/LoadingScreen.css';

export default function LoadingScreen() {
  return (
    <div className="loading-container">
      <div className="loading-content">
        <div className="loader"></div>
        <p>Loading Atlas Todo...</p>
      </div>
    </div>
  );
}
