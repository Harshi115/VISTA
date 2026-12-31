import test from 'node:test';
import assert from 'node:assert/strict';
import {translate,command} from '../shared/logic.js';
import handler,{searchImages} from '../api/vista.js';
test('translation normalizes punctuation and casing',()=>assert.equal(translate(' Good Morning! ','en','hi').text,'सुप्रभात'));
test('six languages can translate known phrase',()=>assert.equal(translate('Danke','de','ta').text,'நன்றி'));
test('unsupported phrase is honest',()=>assert.equal(translate('new unrelated phrase','en','hi').ok,false));
test('same language passes original through',()=>assert.equal(translate('A phrase','en','en').text,'A phrase'));
test('image command produces a query',()=>assert.deepEqual(command('Search images of mountains'),{kind:'images',query:'mountains',text:'Opening image search.'}));
test('translate command routes to Hindi',()=>assert.equal(command('Translate good morning to Hindi').to,'hi'));
test('web command safely encodes input',()=>assert.match(command('Search for React & Node').url,/React%20%26%20Node/));
test('known site uses allowlisted URL',()=>assert.equal(command('open YouTube').url,'https://www.youtube.com/'));
test('unknown command reports instructions',()=>assert.equal(command('rm -rf /').kind,'message'));
test('image API maps thumbnail and source only',async()=>{const items=await searchImages('Sunflowers',async url=>{assert.match(url,/commons.wikimedia.org/);return {ok:true,json:async()=>({query:{pages:[{title:'File:Sunflower.jpg',imageinfo:[{mime:'image/jpeg',thumburl:'https://example.com/thumb.jpg',descriptionurl:'https://commons.wikimedia.org/wiki/File:Sunflower.jpg',url:'https://example.com/original.jpg'}]},{title:'File:Invalid.jpg',imageinfo:[{mime:'image/jpeg',thumburl:'javascript:alert(1)',descriptionurl:'https://example.com'}]}]}})}});assert.equal(items.length,1);assert.equal(items[0].title,'Sunflower')});
function fakeRes(){return {statusCode:0,headers:{},setHeader(k,v){this.headers[k]=v},end(data){this.data=JSON.parse(data)}}}
test('health responds',async()=>{const res=fakeRes();await handler({method:'GET'},res);assert.equal(res.statusCode,200);assert.equal(res.data.runtime,'Node.js')});
test('POST translate endpoint works',async()=>{const res=fakeRes();await handler({method:'POST',body:{action:'translate',text:'Thank you',from:'en',to:'hi'}},res);assert.equal(res.data.text,'धन्यवाद')});
test('POST rejects invalid action',async()=>{const res=fakeRes();await handler({method:'POST',body:{action:'invalid'}},res);assert.equal(res.statusCode,400)});
