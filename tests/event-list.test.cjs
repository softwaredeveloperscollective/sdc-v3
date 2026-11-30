require('./helpers.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const EventList = require('../src/components/Events/EventList').default;
const defaults = { events: [], isLoading: false, isError: false, isFetching: false, onRetry: () => {}, emptyMessage: 'No upcoming events for this chapter.' };
const render = props => renderToStaticMarkup(React.createElement(EventList, { ...defaults, ...props }));

test('pending requests show loading rather than an empty list', () => {
  const html = render({ isLoading: true });
  assert.match(html, /Loading events/);
  assert.doesNotMatch(html, /No upcoming events/);
});

test('errors show a retry action and never masquerade as empty results', () => {
  const html = render({ isError: true });
  assert.match(html, /role="alert"/);
  assert.match(html, /Could not load events/);
  assert.match(html, /Retry/);
  assert.doesNotMatch(html, /No upcoming events/);
  assert.match(render({ isError: true, isFetching: true }), /disabled=""/);
});

test('retry invokes the provided active-query callback', () => {
  let retries = 0;
  const tree = EventList({ ...defaults, isError: true, onRetry: () => retries++ });
  const findButton = node => {
    if (!node || typeof node !== 'object') return undefined;
    if (node.type === 'button') return node;
    return React.Children.toArray(node.props?.children).map(findButton).find(Boolean);
  };
  findButton(tree).props.onClick();
  assert.equal(retries, 1);
});

test('successful empty results display the supplied tab and chapter message', () => {
  for (const emptyMessage of ['No upcoming events for this chapter.', 'No past events yet.']) {
    assert.ok(render({ emptyMessage }).includes(emptyMessage));
  }
});

test('cached events remain visible after a failed refresh', () => {
  const html = render({ isError: true, events: [{ id: 'event', name: 'Mini Hackathon', date: new Date('2026-11-28'), description: 'Build together' }] });
  assert.match(html, /previously loaded results/);
  assert.match(html, /Mini Hackathon/);
});
