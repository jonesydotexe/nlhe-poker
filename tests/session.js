'use strict';
const assert=require('node:assert/strict');
const {create_table}=require('../backend/multiplayer/table.js');
const {create_sessions}=require('../backend/multiplayer/session.js');
let now=0;const table=create_table(),sessions=create_sessions(table,{ttl:100,clock:()=>now});
const a=sessions.issue(0),b=sessions.issue(1);assert.notEqual(a,b);assert.equal(sessions.resolve(a),table.tokens[0]);assert.throws(()=>sessions.issue(0));assert.throws(()=>sessions.issue(6));assert.equal(sessions.resolve('bad'),null);const c=sessions.rotate(a);assert.equal(sessions.resolve(a),null);assert.equal(sessions.resolve(c),table.tokens[0]);assert.equal(sessions.revoke(b),true);assert.equal(sessions.resolve(b),null);now=100;assert.equal(sessions.resolve(c),null);assert.throws(()=>sessions.rotate(c));console.log('11 session assertions passed');
