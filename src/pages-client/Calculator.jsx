'use client';
import DCPage from '../dc/DCPage';
import data from '../generated/calculator.json';
import Logic from '../generated/calculator.logic.js';

export default function Calculator() {
  return <DCPage data={data} Logic={Logic} />;
}
