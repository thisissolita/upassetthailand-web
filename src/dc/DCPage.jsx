'use client';
import React, { useEffect, useReducer, useRef } from 'react';
import { render } from './render';
import { enhance } from './enhance';

export default function DCPage({ data, Logic }) {
  const inst = useRef(null);
  if (!inst.current) inst.current = new Logic({});
  const [, force] = useReducer((x) => x + 1, 0);
  inst.current._update = force;
  useEffect(() => {
    const c = inst.current;
    if (c.componentDidMount) c.componentDidMount();
    const undo = enhance(data.locale);
    return () => { if (c.componentWillUnmount) c.componentWillUnmount(); undo(); };
  }, []);
  const vals = inst.current.renderVals ? inst.current.renderVals() : {};
  return <>{render(data.tree, vals)}</>;
}
