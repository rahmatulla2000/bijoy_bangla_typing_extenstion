'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const DomAdapter = require('../src/content/dom-adapter.js');

function makeMockInput(attrs) {
  const listeners = [];
  const el = {
    nodeType: 1,
    tagName: attrs.tagName || 'INPUT',
    type: attrs.type || 'text',
    value: attrs.value || '',
    selectionStart: attrs.selectionStart ?? (attrs.value || '').length,
    selectionEnd: attrs.selectionEnd ?? (attrs.value || '').length,
    readOnly: Boolean(attrs.readOnly),
    disabled: Boolean(attrs.disabled),
    isContentEditable: Boolean(attrs.isContentEditable),
    name: attrs.name || '',
    id: attrs.id || '',
    getAttribute(k) {
      return attrs[k] !== undefined ? attrs[k] : null;
    },
    setSelectionRange(start, end) {
      this.selectionStart = start;
      this.selectionEnd = end;
    },
    dispatchEvent(evt) {
      listeners.push(evt);
      return true;
    },
    _dispatched: listeners
  };
  return el;
}

test('DomAdapter blocks sensitive, password, numeric, and readonly fields', () => {
  assert.equal(DomAdapter.isEditableTarget(makeMockInput({ type: 'password' })), false);
  assert.equal(DomAdapter.isEditableTarget(makeMockInput({ type: 'number' })), false);
  assert.equal(DomAdapter.isEditableTarget(makeMockInput({ type: 'email' })), false);
  assert.equal(DomAdapter.isEditableTarget(makeMockInput({ autocomplete: 'one-time-code' })), false);
  assert.equal(DomAdapter.isEditableTarget(makeMockInput({ name: 'user_otp_code' })), false);
  assert.equal(DomAdapter.isEditableTarget(makeMockInput({ inputmode: 'numeric' })), false);
  assert.equal(DomAdapter.isEditableTarget(makeMockInput({ readOnly: true })), false);
  assert.equal(DomAdapter.isEditableTarget(makeMockInput({ disabled: true })), false);
});

test('DomAdapter allows standard text inputs, textareas, and contenteditable', () => {
  assert.equal(DomAdapter.isEditableTarget(makeMockInput({ type: 'text' })), true);
  assert.equal(DomAdapter.isEditableTarget(makeMockInput({ type: 'search' })), true);
  assert.equal(DomAdapter.isEditableTarget(makeMockInput({ tagName: 'TEXTAREA' })), true);
  assert.equal(DomAdapter.isEditableTarget(makeMockInput({ tagName: 'DIV', isContentEditable: true })), true);
});

test('DomAdapter replaces text before cursor and updates selection and dispatches input event', () => {
  const input = makeMockInput({ value: 'আমা', selectionStart: 3, selectionEnd: 3 });
  const ok = DomAdapter.replaceTextBeforeCursor(input, 3, 'আমি');
  assert.equal(ok, true);
  assert.equal(input.value, 'আমি');
  assert.equal(input.selectionStart, 3);
  assert.equal(input._dispatched.length, 1);
});
