import React from 'react';

export default function Breadcrumbs({current}) {
  return <nav className="breadcrumbs" aria-label="Breadcrumb">
    <a href="#/">Home</a><span aria-hidden="true">/</span>
    {current && <><a href="#/archive">Archive</a><span aria-hidden="true">/</span></>}
    <span aria-current="page">{current ?? 'Archive'}</span>
  </nav>;
}
