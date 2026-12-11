import {test} from 'node:test';
import assert from 'node:assert/strict';
import {captionWordAt} from '../remotion/reel/captions';
const words=[{text:'wife.',start:18.19,end:18.57},{text:'And',start:18.89,end:19.04},{text:'wife',start:21,end:21.3}];
test('a headline-covered word does not return after the headline disappears',()=>{
 const headlines=[{a:16.1,b:18.57}];
 assert.equal(captionWordAt(words,18.7,headlines),null);
 assert.equal(captionWordAt(words,18.9,headlines)?.text,'And');
 assert.equal(captionWordAt(words,21.1,headlines)?.text,'wife');
});
test('caption hold is bounded and frame seeks do not change caption selection',()=>{
 assert.equal(captionWordAt(words,19.5,[],.3),null);
 const before=captionWordAt(words,18.8,[]);
 captionWordAt(words,21.1,[]);
 assert.deepEqual(captionWordAt(words,18.8,[]),before);
 assert.equal(captionWordAt(words,18.849,[])?.text,'wife.');
 assert.equal(captionWordAt(words,18.85,[])?.text,'And');
});

test('background word suppresses its own caption but preserves the rest of the sentence',()=>{
 const wall=[{a:18,b:19.5,text:'WIFE'}];
 assert.equal(captionWordAt(words,18.7,wall),null);
 assert.equal(captionWordAt(words,18.9,wall)?.text,'And');
});
