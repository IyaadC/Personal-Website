import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TypewriterText from './TypewriterText';
import { playKeystroke } from '../utils/soundEngine';

// Supported commands used for Tab autocomplete matching
const BASE_COMMANDS = [
  'home',
  'education',
  'experience',
  'projects',
  'contact',
  'whoami',
  'ls',
  'skills',
  'theme',
  'sfx',
  'scanlines',
  'robco',
  'sudo',
  'help',
  'clear',
];

// Direct route commands that navigate after a brief simulated terminal delay
const ROUTE_MAP = {
  home: { path: '/home', label: 'Home' },
  education: { path: '/education', label: 'Education' },
  experience: { path: '/experience', label: 'Experience' },
  projects: { path: '/projects', label: 'Projects' },
  contact: { path: '/contact', label: 'Contact' },
};

/**
 * Interactive CRT command-line shell with command history, Tab autocomplete,
 * procedural mechanical keystroke audio, typewriter responses, and navigation cleanup.
 */
export default function Terminal({
  onThemeChange,
  onSfxChange,
  onScanlinesChange,
  theme,
  sfxEnabled,
  scanlinesEnabled,
}) {
  const [userInput, setUserInput] = useState('');
  const [entries, setEntries] = useState([]);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [draftInput, setDraftInput] = useState('');

  const inputRef = useRef(null);
  const logRef = useRef(null);
  const navTimerRef = useRef(null);
  const entryIdRef = useRef(0);

  const navigate = useNavigate();

  // Clear any pending delayed navigation timer if the terminal unmounts
  useEffect(() => {
    return () => {
      if (navTimerRef.current) {
        clearTimeout(navTimerRef.current);
      }
    };
  }, []);

  // Auto-scroll the command log to keep the latest response visible
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [entries]);

  // Appends a command/response pair to the scrollable log (capped at last 15 entries)
  function pushEntry(cmdText, responseText, animate = true) {
    entryIdRef.current += 1;
    const id = entryIdRef.current;
    setEntries((prev) => [...prev.slice(-14), { id, cmd: cmdText, response: responseText, animate }]);
  }

  // Schedules route navigation after a short delay so the user sees the feedback line
  function scheduleNavigation(path) {
    if (navTimerRef.current) {
      clearTimeout(navTimerRef.current);
    }
    navTimerRef.current = setTimeout(() => {
      navTimerRef.current = null;
      navigate(path, { state: { from: '/' } });
    }, 800);
  }

  // Parses and executes the entered terminal command
  function executeCommand(raw) {
    const trimmed = raw.trim();
    const cmd = trimmed.toLowerCase();

    if (!cmd) return;

    // Save command into ArrowUp/ArrowDown history and reset current prompt
    setHistory((prev) => [...prev.slice(-30), trimmed]);
    setHistoryIndex(-1);
    setDraftInput('');
    setUserInput('');

    // Navigation commands (home, education, experience, projects, contact)
    if (ROUTE_MAP[cmd]) {
      const target = ROUTE_MAP[cmd];
      pushEntry(trimmed, `>> Navigating to ${target.label}...`);
      scheduleNavigation(target.path);
      return;
    }

    // Clear terminal log and cancel any pending route jump
    if (cmd === 'clear') {
      if (navTimerRef.current) {
        clearTimeout(navTimerRef.current);
        navTimerRef.current = null;
      }
      setEntries([]);
      return;
    }

    if (cmd === 'help') {
      pushEntry(
        trimmed,
        '>> Nav: home, education, experience, projects, contact\n>> Info: whoami, ls, skills, robco\n>> System: theme <green|amber>, sfx <on|off>, scanlines <on|off>, clear'
      );
      return;
    }

    if (cmd === 'whoami') {
      pushEntry(
        trimmed,
        '>> Iyaad Cassim — Software Engineer | BSc Computing & Software Systems (University of Melbourne)'
      );
      return;
    }

    if (cmd === 'ls') {
      pushEntry(trimmed, '>> home/  education/  experience/  projects/  contact/  README.txt');
      return;
    }

    if (cmd === 'skills') {
      pushEntry(
        trimmed,
        '>> Stack: TypeScript, React, Go (Gin), PostgreSQL, Docker, Vite, JavaScript, C, HTML/CSS, Figma'
      );
      return;
    }

    if (cmd === 'robco') {
      pushEntry(
        trimmed,
        '>> ROBCO INDUSTRIES UNIFIED OPERATING SYSTEM v2.077\n>> COPYRIGHT 2075-2077 ROBCO INDUSTRIES — TERMINAL READY.'
      );
      return;
    }

    if (cmd === 'sudo' || cmd.startsWith('sudo ')) {
      pushEntry(
        trimmed,
        '>> [ROBCO SECURITY]: Permission denied. Nice try, wastelander — incident logged to Overseer.'
      );
      return;
    }

    // Theme switching command synced with the bottom CRT controls bar
    if (cmd === 'theme' || cmd.startsWith('theme ')) {
      const arg = cmd.split(/\s+/)[1];
      if (arg === 'green' || arg === 'amber') {
        onThemeChange?.(arg);
        pushEntry(trimmed, `>> Phosphor theme set to ${arg.toUpperCase()}.`);
      } else {
        pushEntry(trimmed, `>> Current theme: ${theme.toUpperCase()}. Usage: theme green | theme amber`);
      }
      return;
    }

    // Sound effects toggle command synced with soundEngine
    if (cmd === 'sfx' || cmd.startsWith('sfx ')) {
      const arg = cmd.split(/\s+/)[1];
      if (arg === 'on' || arg === 'off') {
        const next = arg === 'on';
        onSfxChange?.(next);
        pushEntry(trimmed, `>> Mechanical audio ${next ? 'ENABLED' : 'MUTED'}.`);
      } else {
        pushEntry(trimmed, `>> Audio is ${sfxEnabled ? 'ON' : 'OFF'}. Usage: sfx on | sfx off`);
      }
      return;
    }

    // Scanline overlay toggle command synced with the bottom CRT controls bar
    if (cmd === 'scanlines' || cmd.startsWith('scanlines ')) {
      const arg = cmd.split(/\s+/)[1];
      if (arg === 'on' || arg === 'off') {
        const next = arg === 'on';
        onScanlinesChange?.(next);
        pushEntry(trimmed, `>> CRT scanlines ${next ? 'ENABLED' : 'DISABLED'}.`);
      } else {
        pushEntry(trimmed, `>> Scanlines are ${scanlinesEnabled ? 'ON' : 'OFF'}. Usage: scanlines on | scanlines off`);
      }
      return;
    }

    // Fallback for unrecognized commands
    pushEntry(trimmed, `>> Error: "${cmd}" not recognised. Type "help" for commands.`);
  }

  // Handles special shell keys (Escape, Tab, ArrowUp/Down, Enter) and mechanical keystroke SFX
  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      // Release input focus so ArrowUp/ArrowDown can navigate the main menu again
      inputRef.current?.blur();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const partial = userInput.trim().toLowerCase();
      if (!partial) return;
      const matches = BASE_COMMANDS.filter((c) => c.startsWith(partial));
      if (matches.length === 1) {
        setUserInput(matches[0]);
        playKeystroke({ key: ' ', automated: false });
      } else if (matches.length > 1) {
        pushEntry(partial, `>> Matches: ${matches.join(', ')}`, false);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      // If no history exists and input is empty, blur back to main menu keyboard navigation
      if (history.length === 0 && userInput === '') {
        inputRef.current?.blur();
        return;
      }
      if (history.length === 0) return;
      if (historyIndex === -1) {
        // Stash current unsent draft before stepping into history
        setDraftInput(userInput);
        const nextIdx = history.length - 1;
        setHistoryIndex(nextIdx);
        setUserInput(history[nextIdx]);
      } else if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setUserInput(history[nextIdx]);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      if (historyIndex < history.length - 1) {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setUserInput(history[nextIdx]);
      } else {
        // Restore stashed draft when returning past the newest history item
        setHistoryIndex(-1);
        setUserInput(draftInput);
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      playKeystroke({ key: 'Enter', automated: false });
      executeCommand(userInput);
      return;
    }

    if (e.key.length === 1 || e.key === 'Backspace') {
      playKeystroke({ key: e.key, automated: false });
    }
  }

  const latestId = entries.length > 0 ? entries[entries.length - 1].id : null;

  return (
    <div
      className="terminal-shell"
      onClick={(e) => {
        if (e.target.tagName !== 'BUTTON') {
          inputRef.current?.focus();
        }
      }}
    >
      {entries.length > 0 && (
        <div ref={logRef} className="terminal-log">
          {entries.map((entry) => (
            <div key={entry.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.15em' }}>
              <span className="terminal-entry terminal-entry--cmd">&gt;&gt; ~ % {entry.cmd}</span>
              {entry.id === latestId && entry.animate ? (
                <TypewriterText
                  as="span"
                  className="terminal-entry terminal-entry--resp"
                  text={entry.response}
                  speedMs={18}
                  showCursor
                />
              ) : (
                <span className="terminal-entry terminal-entry--resp">{entry.response}</span>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="terminal-input-row">
        <span className="terminal-prompt">&gt;&gt; Type command ~ %</span>
        <input
          ref={inputRef}
          aria-label="Terminal command input"
          className="terminal-input"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="help (or ↑↓ menu)"
          autoComplete="off"
          spellCheck={false}
        />
      </div>
    </div>
  );
}
