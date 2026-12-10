import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checks,hash} from './core.mjs';
test('core scenario and approval assertions',()=>checks((ok,label)=>assert.ok(ok,label),hash));
test('SHA-256 content binding',()=>assert.match(hash('packet'),/^[0-9a-f]{64}$/));
