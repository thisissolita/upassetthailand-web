'use client';
import DCPage from '../dc/DCPage';
import data from '../generated/privacy.json';
import Logic from '../generated/privacy.logic.js';

export default function Privacy() {
  return <DCPage data={data} Logic={Logic} />;
}
