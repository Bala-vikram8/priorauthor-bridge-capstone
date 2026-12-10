import {createHash} from 'node:crypto';
export const policy=Object.freeze({"id":"fictional-documentation-v1","version":"1.0","label":"Fictional test fixture, not insurance coverage or clinical guidance","fields":["order","history","summary"]});
export const hash=x=>createHash('sha256').update(x).digest('hex');
function copy(x){return JSON.parse(JSON.stringify(x))}

function canon(x){if(Array.isArray(x))return "["+x.map(canon).join(",")+"]";if(x!==null&&typeof x==="object")return "{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}";return JSON.stringify(x)}

function fixture(name){
 const patientId="SYN-"+name,caseId="CASE-"+name;
 const docs=[{id:"order",patientId,caseId,text:"Order documentation: yes.\nSynthetic lumbar MRI without contrast."},{id:"note",patientId,caseId,text:"History documentation: yes.\nSummary documentation: yes."}];
 if(name==="missing")docs[1].text="History documentation: yes.";
 if(name==="conflict")docs.push({id:"conflict",patientId,caseId,text:"Summary documentation: no."});
 if(name==="negative")docs[1].text="History documentation: yes.\nSummary documentation: no.";
 if(name==="isolation")docs.push({id:"foreign",patientId:"SYN-other",caseId:"CASE-other",text:"Summary documentation: yes."});
 if(!["complete","missing","conflict","negative","isolation"].includes(name))throw Error("Unknown bundled synthetic scenario");
 return {synthetic:true,patientId,caseId,procedure:"lumbar MRI without contrast",docs};
}

function scoped(c){if(c.synthetic!==true||!c.patientId.startsWith("SYN-")||!c.caseId.startsWith("CASE-"))throw Error("Synthetic fixture required");const ids=new Set();for(const d of c.docs){if(d.patientId!==c.patientId||d.caseId!==c.caseId||ids.has(d.id))throw Error("Case isolation or duplicate document violation");ids.add(d.id)}return c.docs}

function baseline(c){return scoped(c).flatMap(d=>d.text.split("\n").flatMap(quote=>{const m=/^(Order|History|Summary) documentation: (yes|no)\.$/.exec(quote);return m?[{field:m[1].toLowerCase(),value:m[2],documentId:d.id,quote}]:[]}))}

function packet(c, candidates, version){
 const docs=scoped(c), accepted=[], rejected=[];
 if(!Array.isArray(candidates))throw Error("Candidate list required");
 for(const f of candidates){
  if(!f||typeof f!=="object"){rejected.push({reason:"invalid candidate"});continue}
  const d=docs.find(d=>d.id===f.documentId);
  const expected=typeof f.field==="string"?f.field.charAt(0).toUpperCase()+f.field.slice(1)+" documentation: "+f.value+".":"";
  if(!policy.fields.includes(f.field)||!["yes","no"].includes(f.value)||!d||f.quote!==expected||!d.text.split("\n").includes(f.quote)){rejected.push({candidate:copy(f),reason:"unsupported or out of scope"});continue}
  const item={field:f.field,value:f.value,documentId:d.id,quote:f.quote,patientId:c.patientId,caseId:c.caseId};
  if(!accepted.some(a=>canon(a)===canon(item)))accepted.push(item);
 }
 const states=Object.fromEntries(policy.fields.map(field=>{const values=[...new Set(accepted.filter(a=>a.field===field).map(a=>a.value))];return [field,values.length===0?"not_found":values.length>1?"conflicting":values[0]]}));
 const ready=policy.fields.every(f=>states[f]==="yes")&&rejected.length===0;
 return {patientId:c.patientId,caseId:c.caseId,procedure:c.procedure,version,policy:copy(policy),accepted,rejected,states,ready,disclaimer:"Synthetic administrative documentation check only"};
}

function start(c,candidates,mode){const raw=copy(candidates),p=packet(c,raw,1);return {case:copy(c),mode,raw,preReview:copy(p),packet:p,candidates:copy(raw),reviewer:null,approval:null,receipt:null,audit:[{event:"prepared",version:1}]}}

function review(s,candidates,reviewer){if(s.receipt)throw Error("Already submitted");if(!reviewer||!reviewer.trim())throw Error("Reviewer required");const p=packet(s.case,candidates,s.packet.version+1);const reference=packet(s.case,baseline(s.case),p.version);if(canon(p.accepted.slice().sort((a,b)=>canon(a).localeCompare(canon(b))))!==canon(reference.accepted.slice().sort((a,b)=>canon(a).localeCompare(canon(b))))||p.rejected.length)throw Error("Review must account for all supported fixture evidence; correct or reject");s.candidates=copy(candidates);s.packet=p;s.reviewer=reviewer;s.approval=null;s.audit.push({event:"reviewed",reviewer,version:p.version,ready:p.ready});return p}

function approve(s,hash){if(s.receipt||!s.reviewer||!s.packet.ready)throw Error("Readiness and human review required");if(canon(packet(s.case,s.candidates,s.packet.version))!==canon(s.packet))throw Error("Packet modified; review again");s.approval={reviewer:s.reviewer,version:s.packet.version,policyVersion:policy.version,digest:hash(canon(s.packet)),timestamp:new Date().toISOString()};s.audit.push({event:"approved",...s.approval});return copy(s.approval)}

function submit(s,hash,fail=false){if(s.receipt)return copy(s.receipt);if(!s.reviewer||!s.packet.ready||!s.approval||s.approval.reviewer!==s.reviewer||s.approval.version!==s.packet.version||s.approval.policyVersion!==policy.version||s.approval.digest!==hash(canon(s.packet))||canon(packet(s.case,s.candidates,s.packet.version))!==canon(s.packet))throw Error("No current valid approval");if(fail){s.audit.push({event:"simulated_failure",version:s.packet.version});return {status:"technical_failure",synthetic:true}}s.receipt={status:"received",synthetic:true,caseId:s.case.caseId,digest:s.approval.digest};s.audit.push({event:"simulated_received",...s.receipt});return copy(s.receipt)}

function checks(assert,hash){
 const c=fixture("complete"), b=baseline(c), s=start(c,b,"baseline");
 assert(s.packet.ready,"complete case ready");
 assert(!s.approval,"no automatic approval");
 let blocked=false;try{submit(s,hash)}catch{blocked=true}assert(blocked,"no unapproved submit");
 review(s,b,"test reviewer");approve(s,hash);assert(submit(s,hash,true).status==="technical_failure"&&!s.receipt,"failure not submitted");
 assert(submit(s,hash).status==="received","approved simulated receipt");assert(submit(s,hash).digest===s.receipt.digest,"retry same receipt");
 for(const name of ["missing","conflict","negative"]){const f=fixture(name),q=start(f,baseline(f),"baseline");assert(!q.packet.ready,name+" blocked");review(q,baseline(f),"test");let refused=false;try{approve(q,hash)}catch{refused=true}assert(refused,name+" approval blocked")}
 const h=start(c,[...b,{field:"summary",value:"yes",documentId:"fake",quote:"Summary documentation: yes."}],"injected test");assert(h.packet.rejected.length===1&&!h.packet.ready,"unsupported candidate blocked");
 let cross=false;try{baseline(fixture("isolation"))}catch{cross=true}assert(cross,"foreign patient blocked");
 const t=start(c,b,"baseline");review(t,b,"test");approve(t,hash);t.packet.states.summary="no";let stale=false;try{submit(t,hash)}catch{stale=true}assert(stale,"tampered packet blocked");
 const u=start(c,b,"baseline");review(u,b,"test");approve(u,hash);review(u,b,"test");assert(!u.approval,"revision clears approval");
 const v=start(c,b.slice(0,2),"baseline");let omitted=false;try{review(v,b.slice(0,2),"test")}catch{omitted=true}assert(omitted,"omission requires correction");
}
export {fixture,scoped,baseline,packet,start,review,approve,submit,checks};
