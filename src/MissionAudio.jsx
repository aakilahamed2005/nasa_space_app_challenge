import React, {useEffect, useRef, useState} from 'react';
import {audioStories} from './audioStories';
import './missionAudio.css';

export default function MissionAudio({story}) {
  const [failed, setFailed] = useState(false);
  const returnFocus = useRef(false);
  const transcript = useRef(null);
  useEffect(() => {
    if (failed && returnFocus.current) transcript.current?.focus();
  }, [failed]);

  return <section id="audio" className="mission-audio" tabIndex="-1" aria-labelledby="mission-audio-title">
    <h2 id="mission-audio-title">Listen to the story</h2>
    <p>Short audio story · synthesized narration</p>
    {failed ? <p role="status">The recording couldn’t load. You can read the transcript below.</p> :
      <audio controls preload="none" src={'/audio/' + story.id + '.mp3'} onError={event => {
        returnFocus.current = document.activeElement === event.currentTarget;
        setFailed(true);
      }}
        aria-label={'Audio story for ' + story.name}/>}
    <details className="audio-transcript" open={failed || undefined}>
      <summary ref={transcript}>Read transcript</summary>
      <p>{audioStories[story.id]}</p>
    </details>
  </section>;
}
