import React from 'react';

// Schematics explain the measurement endpoints; only the chart bars are to scale.
export default function MeasurementDiagram({item}) {
  const vertical = item.id === 'eagle';
  return <figure className="measurement-diagram">
    <svg viewBox="0 0 320 160" role="img" aria-label={`${item.name}: ${item.measurement}. Schematic, not to scale.`}>
      <g className="diagram-craft" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        {item.id==='ingenuity'&&<><path d="M160 52v52M124 50h72v8h-72zM50 70h220M64 81h192"/><rect x="145" y="96" width="30" height="24" rx="3"/><path d="m146 115-28 20m55-20 28 20m-80-32 17 19m58-19-17 19"/></>}
        {['opportunity','lunar-rover'].includes(item.id)&&<><path d="M61 95h198l-18 23H82zM82 118l-8 14m165-14 9 14"/><circle cx="83" cy="131" r="12"/>{item.id==='opportunity'&&<circle cx="163" cy="131" r="12"/>}<circle cx="239" cy="131" r="12"/>{item.id==='opportunity'?<><path d="M91 94V60h23v35M81 60h42V49H81zM60 94l55-15h110l35 15M210 114l33 6 23-12"/></>:<><path d="M156 95V70h-27v25M217 95V60m-13 0h26M77 95l6-19 20-6"/></>}</>}
        {item.id==='insight'&&<><ellipse cx="88" cy="97" rx="45" ry="25"/><ellipse cx="232" cy="97" rx="45" ry="25"/><path d="M88 72v50m-45-25h90m99-25v50m-45-25h90M133 97h54M140 84h40v28h-40zM147 112l-13 22m39-22 13 22M160 84V63m-5 0h10"/></>}
        {item.id==='dawn'&&<><path d="M36 80h104v40H36zM180 80h104v40H180zM140 100h40M62 80v40m26-40v40m26-40v40m92-40v40m26-40v40m26-40v40M148 87h24v27h-24zM160 87V65"/><ellipse cx="160" cy="62" rx="20" ry="7"/></>}
        {vertical&&<><path d="M139 31h43l13 19-13 26h-42l-15-26zM132 76h60v33h-60zM140 109l-33 27m75-27 34 27M101 136h22m82 0h22M150 109l-5 13h32l-5-13"/><path d="m140 48 12-10 10 14m6 0 9-13 9 10"/></>}
      </g>
      <g className="diagram-guides" fill="none" stroke="currentColor" strokeWidth="1">
        {vertical?<path d="M102 31h-31m30 105H71"/>:<path d={item.id==='dawn'?'M36 42v33m248-33v33':item.id==='insight'?'M43 42v30m234-30v30':item.id==='ingenuity'?'M50 35v30m220-30v30':'M61 35v50m198-50v50'}/>}
      </g>
      <path className="diagram-measure" pathLength="1" fill="none" stroke="currentColor" strokeWidth="2.5" d={vertical?'M80 31v105':item.id==='dawn'?'M36 42h248':item.id==='insight'?'M43 42h234':item.id==='ingenuity'?'M50 35h220':'M61 35h198'}/>
      <g className="diagram-endpoints" fill="currentColor">
        {vertical?<><circle cx="80" cy="31" r="3"/><circle cx="80" cy="136" r="3"/></>:<><circle cx={item.id==='dawn'?36:item.id==='insight'?43:item.id==='ingenuity'?50:61} cy={['dawn','insight'].includes(item.id)?42:35} r="3"/><circle cx={item.id==='dawn'?284:item.id==='insight'?277:item.id==='ingenuity'?270:259} cy={['dawn','insight'].includes(item.id)?42:35} r="3"/></>}
      </g>
    </svg>
    <figcaption><strong>{item.measurement}</strong><span>Schematic · not to scale</span></figcaption>
  </figure>;
}
