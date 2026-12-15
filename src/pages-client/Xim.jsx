'use client';
import DCPage from '../dc/DCPage';
import data from '../generated/xim.json';
import Logic from '../generated/xim.logic.js';

export default function Xim() {
  return <DCPage data={data} Logic={Logic} />;
}
