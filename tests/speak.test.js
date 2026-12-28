const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname,'../Voice-main/speak.js'),'utf8');

function createPage(Recognition) {
  const nodes = Object.fromEntries(['#btn','#content','#voice'].map(id=>[id,{
    style:{}, innerText:'', disabled:false, setAttribute(){},
    addEventListener(name,fn){this[name]=fn}
  }]));
  const instance = {};
  const context = {
    document:{querySelector:id=>nodes[id]},
    window: Recognition ? {SpeechRecognition: function(){Object.assign(instance,new Recognition()); return instance;}} : {},
    console, setTimeout(){}, alert(){},
  };
  vm.runInNewContext(source,context);
  return {nodes,instance};
}

test('unsupported browser exposes status without crashing',()=>{
  const {nodes}=createPage(null);
  assert.equal(nodes['#btn'].disabled,true);
  assert.match(nodes['#content'].innerText,/not supported/i);
});

test('recognition end and denial restore the microphone button',()=>{
  const {nodes,instance}=createPage(function(){this.start=()=>{}});
  nodes['#btn'].click();
  assert.equal(nodes['#voice'].style.display,'block');
  instance.onerror({error:'not-allowed'});
  assert.equal(nodes['#btn'].style.display,'flex');
  assert.match(nodes['#content'].innerText,/denied/);
  nodes['#btn'].click();
  instance.onend();
  assert.equal(nodes['#voice'].style.display,'none');
});

test('recognition start failure restores the control',()=>{
  const {nodes}=createPage(function(){this.start=()=>{throw Error('unavailable')}});
  nodes['#btn'].click();
  assert.equal(nodes['#btn'].style.display,'flex');
  assert.match(nodes['#content'].innerText,/could not start/i);
});
