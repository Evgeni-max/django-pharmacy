import React from 'react';
import MedicationConsultant from '../components/MedicationConsultant';
import './Consultation.css';

// Функциональный компонент с декларативной функцией
function Consultation() {
  return (
    <div className="consultation-page">
      <h1 className="consultation-page-title">Консультация по медикаментам</h1>
      <MedicationConsultant />
    </div>
  );
}

export default Consultation;

