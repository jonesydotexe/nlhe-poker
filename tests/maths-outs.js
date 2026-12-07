const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.match(html, /id="math_outs" type="range" min="0" max="21" step="1" value="5"/);
const fields=Object.fromEntries(Object.entries({math_pot:'12',math_bet:'6',math_outs:'5',math_cards:'1',math_outs_value:'',math_result:'',math_reveal:''}).map(([k,value])=>[k,{value,textContent:'',listeners:{},addEventListener(n,f){(this.listeners[n]??=[]).push(f)},checkValidity(){return true}}]));
vm.runInNewContext(fs.readFileSync(path.join(root,'frontend/maths.js'),'utf8'),{document:{getElementById:id=>fields[id]}});
assert.equal(fields.math_outs_value.value,'5');
for(const o of [0,5,15,21]){fields.math_outs.value=String(o);fields.math_outs.listeners.input.forEach(f=>f());assert.equal(fields.math_outs_value.value,String(o));fields.math_reveal.onclick();assert.ok(fields.math_result.textContent.includes(`draw estimate: ${o} × 2 = ${o*2}%`));}
for(const o of [-1,22,2.5]){fields.math_outs.value=String(o);fields.math_reveal.onclick();assert.match(fields.math_result.textContent,/enter valid/);}
console.log('outs slider configuration, live value, boundary calculations and invalid values passed');
