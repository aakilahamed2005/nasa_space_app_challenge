import React from 'react';

export default function Breadcrumbs({current, parent = {label:'Archive', href:'#/archive'}}) {
  return <nav className="breadcrumbs" aria-label="Breadcrumb">
    <a href="#/">Home</a><span aria-hidden="true">/</span>
    {current && parent && <><a href={parent.href}>{parent.label}</a><span aria-hidden="true">/</span></>}
    <span aria-current="page">{current ?? 'Archive'}</span>
  </nav>;
}
