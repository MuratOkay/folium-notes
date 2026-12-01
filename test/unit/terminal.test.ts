import { describe, expect, it } from 'vitest';
import {
  extractTerminalCommands,
  terminalCommandFromLine,
  terminalCommandFromSelection,
} from '../../src/core/terminal';

describe('terminalCommandFromLine', () => {
  it('sends plain command lines unchanged', () => {
    expect(terminalCommandFromLine('npm test')).toEqual({ text: 'npm test' });
    expect(terminalCommandFromLine('  git status  ')).toEqual({ text: 'git status' });
  });

  it('strips list, task and ordered markers', () => {
    expect(terminalCommandFromLine('- npm run build')).toEqual({ text: 'npm run build' });
    expect(terminalCommandFromLine('* npm run lint')).toEqual({ text: 'npm run lint' });
    expect(terminalCommandFromLine('+ git pull')).toEqual({ text: 'git pull' });
    expect(terminalCommandFromLine('- [ ] npm test')).toEqual({ text: 'npm test' });
    expect(terminalCommandFromLine('* [x] npm run deploy')).toEqual({ text: 'npm run deploy' });
    expect(terminalCommandFromLine('1. npm ci')).toEqual({ text: 'npm ci' });
    expect(terminalCommandFromLine('2) docker compose up')).toEqual({ text: 'docker compose up' });
  });

  it('strips blockquotes and shell prompts', () => {
    expect(terminalCommandFromLine('> npm test')).toEqual({ text: 'npm test' });
    expect(terminalCommandFromLine('$ npm install')).toEqual({ text: 'npm install' });
    expect(terminalCommandFromLine('PS> Get-ChildItem')).toEqual({ text: 'Get-ChildItem' });
    expect(terminalCommandFromLine('❯ git log --oneline')).toEqual({ text: 'git log --oneline' });
    expect(terminalCommandFromLine('> - [ ] npm test')).toEqual({ text: 'npm test' });
  });

  it('unwraps a line that is a single inline code span', () => {
    expect(terminalCommandFromLine('`npm test -- --watch`')).toEqual({ text: 'npm test -- --watch' });
    expect(terminalCommandFromLine('- `git status --short`')).toEqual({ text: 'git status --short' });
    expect(terminalCommandFromLine('- [ ] `npm test`')).toEqual({ text: 'npm test' });
  });

  it('refuses headings, fences and empty lines', () => {
    expect(terminalCommandFromLine('## Run')).toEqual({ reason: 'heading' });
    expect(terminalCommandFromLine('# Title')).toEqual({ reason: 'heading' });
    expect(terminalCommandFromLine('```bash')).toEqual({ reason: 'fence' });
    expect(terminalCommandFromLine('~~~')).toEqual({ reason: 'fence' });
    expect(terminalCommandFromLine('   ')).toEqual({ reason: 'empty' });
    expect(terminalCommandFromLine('- [ ] ')).toEqual({ reason: 'empty' });
  });

  it('keeps shell syntax such as pipes, quotes and variables', () => {
    expect(terminalCommandFromLine('$ npm test | tee out.log')).toEqual({ text: 'npm test | tee out.log' });
    expect(terminalCommandFromLine('echo "hello world"')).toEqual({ text: 'echo "hello world"' });
    expect(terminalCommandFromLine('FOO=1 npm start')).toEqual({ text: 'FOO=1 npm start' });
    expect(terminalCommandFromLine('- rm -rf ./tmp # careful')).toEqual({ text: 'rm -rf ./tmp # careful' });
  });
});

describe('terminalCommandFromSelection', () => {
  it('keeps command lines and drops fences and blank lines', () => {
    const selection = ['```bash', 'npm ci', '', 'npm test', '```'].join('\n');
    expect(terminalCommandFromSelection(selection)).toBe('npm ci\nnpm test');
  });

  it('normalises list markers in a selection', () => {
    const selection = ['- npm ci', '- [ ] npm test', '## Not this', '> $ git status'].join('\n');
    expect(terminalCommandFromSelection(selection)).toBe('npm ci\nnpm test\ngit status');
  });

  it('handles CRLF and returns undefined for nothing usable', () => {
    expect(terminalCommandFromSelection('npm ci\r\nnpm test\r\n')).toBe('npm ci\nnpm test');
    expect(terminalCommandFromSelection('```\n\n```')).toBeUndefined();
    expect(terminalCommandFromSelection('   ')).toBeUndefined();
  });
});

describe('extractTerminalCommands', () => {
  it('collects fenced code block commands with their line numbers', () => {
    const body = ['# Commands', '', '```bash', 'npm ci', '$ npm test', '```', '', 'npm run prose'].join('\n');
    expect(extractTerminalCommands(body)).toEqual([
      { line: 4, text: 'npm ci' },
      { line: 5, text: 'npm test' },
    ]);
  });

  it('collects explicit $ lines outside fences, including list markers', () => {
    const body = ['- $ git status', '- [ ] $ npm test', 'Plain prose', '- npm run lint'].join('\n');
    expect(extractTerminalCommands(body)).toEqual([
      { line: 1, text: 'git status' },
      { line: 2, text: 'npm test' },
    ]);
  });

  it('ignores prose, headings, blank lines and tilde fences', () => {
    const body = ['## Run', '', '~~~bash', 'docker compose up', '~~~', '', 'Some explanation.'].join('\n');
    expect(extractTerminalCommands(body)).toEqual([{ line: 4, text: 'docker compose up' }]);
  });

  it('ignores non-shell code blocks from a pasted Markdown document', () => {
    const body = [
      '# Project docs',
      '',
      '```js',
      'const x = 1;',
      'console.log(x);',
      '```',
      '',
      '```json',
      '{',
      '  "name": "demo"',
      '}',
      '```',
      '',
      '```yaml',
      'name: demo',
      '```',
      '',
      '```markdown',
      'Some prose.',
      '```',
    ].join('\n');
    expect(extractTerminalCommands(body)).toEqual([]);
  });

  it('keeps shell blocks with language aliases and brace syntax', () => {
    const body = [
      '```sh',
      'npm ci',
      '```',
      '',
      '```{.zsh}',
      'brew install jq',
      '```',
      '',
      '```powershell',
      'Get-ChildItem',
      '```',
      '',
      '```language-bash',
      'npm test',
      '```',
    ].join('\n');
    expect(extractTerminalCommands(body)).toEqual([
      { line: 2, text: 'npm ci' },
      { line: 6, text: 'brew install jq' },
      { line: 10, text: 'Get-ChildItem' },
      { line: 14, text: 'npm test' },
    ]);
  });

  it('only takes explicit prompts from unlabelled fences', () => {
    const body = ['```', 'src/', '  app.ts', '$ npm test', '```'].join('\n');
    expect(extractTerminalCommands(body)).toEqual([{ line: 4, text: 'npm test' }]);
  });

  it('keeps nested fences inside a longer fence so their contents stay ignored', () => {
    const body = [
      '````markdown',
      'Run:',
      '',
      '```bash',
      'npm ci',
      '```',
      '````',
      '',
      '```bash',
      'npm test',
      '```',
    ].join('\n');
    expect(extractTerminalCommands(body)).toEqual([{ line: 10, text: 'npm test' }]);
  });
});
