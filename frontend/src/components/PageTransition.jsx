import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Subtle page transition. Remounts content on route change and fades it in.
 */
const PageTransition = ({ children }) => {
  const location = useLocation();
  const [key, setKey] = useState(location.pathname);

  useEffect(() => {
    setKey(location.pathname);
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, [location.pathname]);

  return (
    <div key={key} className="animate-fade-up">
      {children}
    </div>
  );
};

export default PageTransition;
