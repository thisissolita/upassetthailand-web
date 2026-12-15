'use client';
import DCPage from '../dc/DCPage';
import data from '../generated/home-th.json';
import Logic from '../generated/home-th.logic.js';

export default function HomeTh() {
  return <DCPage data={data} Logic={Logic} />;
}
