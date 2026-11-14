import React, {useState} from 'react';

export default function MissionImage({src, alt, source, ...props}) {
  const [failedSource, setFailedSource] = useState(null);
  if (failedSource === src) {
    return <div className="mission-image-fallback">
      <span role="img" aria-label={alt + ' (image unavailable)'}>Image unavailable</span>
      {source && <a href={source} target="_blank" rel="noreferrer">View image source <span aria-hidden="true">↗</span></a>}
    </div>;
  }
  return <img {...props} src={src} alt={alt} onError={() => setFailedSource(src)}/>;
}
