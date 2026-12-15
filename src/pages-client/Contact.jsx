'use client';
import DCPage from '../dc/DCPage';
import data from '../generated/contact.json';
import Logic from '../generated/contact.logic.js';

export default function Contact() {
  return <DCPage data={data} Logic={Logic} />;
}
