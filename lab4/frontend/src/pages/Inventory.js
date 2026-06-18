import React from 'react';
import DrugInventory from '../components/DrugInventory';
import './Inventory.css';

// Функциональный компонент с декларативной функцией
function Inventory() {
  return (
    <div className="inventory-page">
      <DrugInventory />
    </div>
  );
}

export default Inventory;

