// Test-only browser bundle of the real interactive components. Server actions are
// replaced with deterministic mocks; no credentials, authentication bypass or app route.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import ts from 'typescript';
const require=createRequire(import.meta.url);
const modules=[];const ids=new Map();
function add(file){
 if(ids.has(file))return ids.get(file);
 const id=modules.length;ids.set(file,id);modules.push('');
 let source=fs.readFileSync(file,'utf8');
 if(/\.[tj]sx?$/.test(file)&&!file.includes('node_modules'))source=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2020}}).outputText;
 source=source.replace(/require\(["']([^"']+)["']\)/g,(_,specifier)=>{
  if(specifier==='next/navigation')return '({useRouter:()=>({push:()=>{}})})';
  if(specifier==='../actions')return file.includes('jobs')?'window.fixtureJobActions':'window.fixtureInterviewActions';
  if(specifier==='../schema')return file.includes('jobs')?'window.fixtureJobSchema':'window.fixtureInterviewSchema';
  const resolved=createRequire(file).resolve(specifier);return `load(${add(resolved)})`;
 });
 modules[id]=`function(module,exports,load){const process={env:{NODE_ENV:'production'}};\n${source}\n}`;return id;
}
const react=add(require.resolve('react'));const dom=add(require.resolve('react-dom/client'));
const pipeline=add(path.resolve('src/features/jobs/components/pipeline.tsx'));
const practice=add(path.resolve('src/features/interviews/components/practice.tsx'));
const palette=add(path.resolve('src/features/navigation/command-palette.tsx'));
fs.mkdirSync('test-results',{recursive:true});
fs.writeFileSync('test-results/phase5-interactive.js',`(()=>{const modules=[${modules.join(',')}],cache={};function load(id){if(cache[id])return cache[id].exports;const m=cache[id]={exports:{}};modules[id](m,m.exports,load);return m.exports;}
window.fixtureJobSchema={stages:['saved','applied','assessment','interview','offer','rejected','withdrawn'],stageLabels:{saved:'Saved',applied:'Applied',assessment:'Assessment',interview:'Interview',offer:'Offer',rejected:'Rejected',withdrawn:'Withdrawn'}};
window.fixtureInterviewSchema={categories:['product_sense','execution','strategy','behavioral','technical'],categoryLabels:{product_sense:'Product sense',execution:'Execution',strategy:'Strategy',behavioral:'Behavioral',technical:'Technical'}};
window.fixtureCalls=[];window.fixtureFail=false;
let applications=[{id:'job-1',company:'Example Company',role:'Product manager',stage:'saved',next_action:'Follow up',next_action_on:'2026-01-01'}];
let questions=[{id:'q1',category:'product_sense',question:'How would you improve discovery?',answer:'SAVED ANSWER SENTINEL',confidence:1,last_practised_on:null},{id:'q2',category:'strategy',question:'How would you choose a market?',answer:'Market notes',confidence:3,last_practised_on:null}];
window.fixtureJobActions={deleteApplication:async input=>{window.fixtureCalls.push(input);if(window.fixtureFail)return {ok:false,message:'Delete failed. Try again.'};applications=applications.filter(a=>a.id!==input.id);render();return {ok:true,message:'Application deleted.'};},moveApplication:async input=>{window.fixtureCalls.push(input);if(window.fixtureFail)return {ok:false,message:'Save failed. Try again.'};applications=applications.map(a=>a.id===input.id?{...a,stage:input.stage}:a);render();return {ok:true,message:'Saved.'};}};
window.fixtureInterviewActions={savePractice:async input=>{window.fixtureCalls.push(input);if(window.fixtureFail)return {ok:false,message:'Save failed. Try again.'};questions=questions.map(q=>q.id===input.id?{...q,...input,last_practised_on:'2026-11-27'}:q).sort((a,b)=>a.confidence-b.confidence);render();return {ok:true,message:'Saved.'};}};
const React=load(${react}),root=load(${dom}).createRoot(document.getElementById('root'));
function render(){root.render(React.createElement('div',{className:'page'},React.createElement(load(${palette}).CommandPalette,{cases:[{id:"fixture",title:"Discovery study"}]}),React.createElement(load(${pipeline}).Pipeline,{applications,today:'2026-11-27'}),React.createElement(load(${practice}).Practice,{questions})));}render();})();`);
