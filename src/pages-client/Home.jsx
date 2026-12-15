'use client';
import DCPage from '../dc/DCPage';
import data from '../generated/home.json';
import Logic from '../generated/home.logic.js';

export default function Home() {
  return <DCPage data={data} Logic={Logic} />;
}
