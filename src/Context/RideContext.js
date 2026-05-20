// src/Context/RideContext.js

import React, { createContext, useContext, useState } from 'react';

const RideContext = createContext();

export const useRide = () => useContext(RideContext);

export const RideProvider = ({ children }) => {

  // ── Contador que sube cada vez que se solicita un viaje ──
  // Cuando cambia, HistoryScreen recarga automáticamente
  const [ridesCount, setRidesCount] = useState(0);

  const notifyNewRide = () => {
    setRidesCount((prev) => prev + 1);
  };

  return (
    <RideContext.Provider value={{ ridesCount, notifyNewRide }}>
      {children}
    </RideContext.Provider>
  );
};