import React, {useEffect, useRef, useState} from 'react';
import Icon from './Icon';
import {audioStories} from './audioStories';
import {tracks} from '../scripts/audio-manifest.json';
import './missionAudio.css';

const speeds = [0.85, 1, 1.15, 1.3];

function timeLabel(seconds) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}

export default function MissionAudio({story}) {
  const audio = useRef(null);
  const controls = useRef(null);
  const transcript = useRef(null);
  const returnFocus = useRef(false);
  const lastSaved = useRef(null);
  const playAttempt = useRef(0);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState('');
  const track = tracks[story.id];
  const revision = track.audioSha256.slice(0, 12);
  const storageKey = 'offworld-narration:' + story.id + ':' + revision;

  useEffect(() => {
    const media = audio.current;
    return () => {
      playAttempt.current++;
      media?.pause();
    };
  }, []);

  useEffect(() => {
    if (failed && returnFocus.current) transcript.current?.focus();
  }, [failed]);

  function savePosition(seconds) {
    const position = Math.floor(seconds);
    if (lastSaved.current === position) return;
    lastSaved.current = position;
    try {
      if (position > 0) localStorage.setItem(storageKey, String(position));
      else localStorage.removeItem(storageKey);
    } catch {
      // The controls still work when storage is unavailable.
    }
  }

  function readMetadata(event) {
    const media = event.currentTarget;
    if (!Number.isFinite(media.duration) || media.duration <= 0) return;
    setDuration(media.duration);
    media.playbackRate = speed;
    try {
      const saved = Number(localStorage.getItem(storageKey));
      if (saved > 0 && saved < media.duration - 3) {
        media.currentTime = saved;
        setTime(saved);
      }
    } catch {
      // Resume is optional.
    }
  }

  function fail() {
    returnFocus.current = !!controls.current?.contains(document.activeElement);
    setWaiting(false);
    setPlaying(false);
    setFailed(true);
  }

  async function startPlayback() {
    const media = audio.current;
    const attempt = ++playAttempt.current;
    setNotice('');
    setWaiting(media.readyState < 3);
    try {
      await media.play();
    } catch (error) {
      if (attempt !== playAttempt.current || audio.current !== media) return;
      setWaiting(false);
      if (media.error || error.name === 'NotSupportedError') {
        if (!media.error) fail();
      } else if (error.name !== 'AbortError') {
        setNotice('Playback was interrupted. Press Play to try again.');
      }
    }
  }

  function togglePlayback() {
    if (audio.current.paused) {
      void startPlayback();
    } else {
      playAttempt.current++;
      audio.current.pause();
    }
  }

  function seek(seconds) {
    const media = audio.current;
    if (!duration || !Number.isFinite(seconds)) return;
    media.currentTime = Math.min(Math.max(seconds, 0), duration);
    setTime(media.currentTime);
    savePosition(media.currentTime);
  }

  return <section id="audio" className="mission-audio" tabIndex="-1" aria-labelledby="mission-audio-title">
    <h2 id="mission-audio-title">Listen to the story</h2>
    <p id="mission-audio-disclosure">AI-generated narration</p>
    {failed ? <p role="status">The recording couldn’t load. The transcript is available below.</p> :
      <div className="narration-player" ref={controls} role="group" aria-label={story.name + ' narration'}
        aria-describedby="mission-audio-disclosure">
        <audio ref={audio} preload="none" src={'/audio/' + story.id + '.mp3?v=' + revision}
          onLoadedMetadata={readMetadata}
          onPlay={() => setPlaying(true)}
          onPlaying={() => setWaiting(false)}
          onWaiting={event => { if (!event.currentTarget.paused) setWaiting(true); }}
          onPause={event => {
            setPlaying(false);
            setWaiting(false);
            savePosition(event.currentTarget.ended ? 0 : event.currentTarget.currentTime);
          }}
          onTimeUpdate={event => {
            const media = event.currentTarget;
            setTime(media.currentTime);
            savePosition(media.ended ? 0 : media.currentTime);
          }}
          onEnded={() => {
            setPlaying(false);
            setWaiting(false);
            savePosition(0);
          }}
          onError={fail}/>
        <div className="narration-transport">
          <button type="button" className="narration-play" onClick={togglePlayback}>
            <Icon name={playing ? 'pause' : 'play'} size={19}/>{playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" className="narration-replay" disabled={!duration} onClick={() => {
            seek(0);
            void startPlayback();
          }}>
            <Icon name="replay" size={18}/>Replay
          </button>
          <label className="narration-speed">Speed
            <select value={speed} onChange={event => {
              const next = Number(event.target.value);
              audio.current.playbackRate = next;
              setSpeed(next);
            }}>
              {speeds.map(rate => <option key={rate} value={rate}>{rate}×</option>)}
            </select>
          </label>
        </div>
        <div className="narration-progress">
          <input type="range" min="0" max={duration || 1} step="any" value={Math.min(time, duration)}
            disabled={!duration} onChange={event => seek(event.target.valueAsNumber)}
            aria-label="Narration position" aria-valuetext={timeLabel(time) + ' of ' + timeLabel(duration)}
            onKeyDown={event => {
              const offsets = {ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5};
              if (!(event.key in offsets)) return;
              event.preventDefault();
              seek(audio.current.currentTime + offsets[event.key]);
            }}/>
          <span className="narration-time" aria-hidden="true">{timeLabel(time)} / {timeLabel(duration || track.seconds)}</span>
        </div>
        <div className="narration-status" role="status">{waiting ? 'Loading audio…' : notice}</div>
      </div>}
    <details className="audio-transcript" open={failed || undefined}>
      <summary ref={transcript}>Read transcript</summary>
      {audioStories[story.id].split('\n\n').map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </details>
  </section>;
}
