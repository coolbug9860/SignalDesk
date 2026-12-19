const $ = id => document.getElementById(id);
let selected = 0, savedOnly = false;
const saved = new Set(), removed = new Set();
const topics = records.map(([name,sector,score,title,source,reason,next,question],i) => ({
  name,sector,score,title,source,reason,next,question,
  evidenceId:'R0'+(i+1), timestamp:i===5 ? NaN : Date.UTC(2026,11,16-i),
  url:'https://bulletin.test/record/'+(i+1)
}));
for (const sector of new Set(topics.map(t=>t.sector))) $('sector').add(new Option(sector,sector));
function check(i) {
  const t=topics[i];
  try {
    const [result]=Evidence.resolveEvidence([{evidenceId:t.evidenceId,reportTitle:t.name+' market',marketKeyword:t.name}],removed.has(i)?[]:[t]);
    return result.evidence;
  } catch(e) {
    if(e instanceof Evidence.EvidenceError) return null;
    throw e;
  }
}
function render() {
  const ids=topics.map((_,i)=>i).filter(i=>(!$('sector').value||topics[i].sector===$('sector').value)&&(!savedOnly||saved.has(i)));
  if(!ids.includes(selected)) selected=ids[0];
  $('saved').textContent='Saved ('+saved.size+')';
  $('saved').setAttribute('aria-pressed',String(savedOnly));
  $('list').replaceChildren();
  $('detail').replaceChildren();
  if(!ids.length){
    $('list').innerHTML='<p id="empty">No saved topics in this view.</p>';
    $('detail').innerHTML='<button id="reset">Show all topics</button>';
    $('reset').onclick=()=>{savedOnly=false;$('sector').value='';render()};
    return;
  }
  for(const i of ids){
    const t=topics[i],b=document.createElement('button');
    b.className='row';
    b.setAttribute('aria-pressed',String(i===selected));
    b.innerHTML='<span class="rank">'+(check(i)?t.score:'—')+'</span><span>'+t.name+'<small>'+t.sector+(check(i)?'':' · Held')+'</small></span><b>'+(saved.has(i)?'★':'›')+'</b>';
    b.onclick=()=>{selected=i;render();document.querySelector('.row[aria-pressed=true]').focus({preventScroll:true});if(innerWidth<=780)$('detail').scrollIntoView({block:'nearest'})};
    $('list').append(b);
  }
  const i=selected,t=topics[i],match=check(i),missing=removed.has(i);
  const date=Number.isFinite(t.timestamp)?new Date(t.timestamp).toLocaleDateString('en-GB',{timeZone:'UTC',dateStyle:'medium'}):'Date missing';
  const outcome=match?'Source matched':missing?'Held · Record removed':'Held · Date missing';
  const caption=missing?'No record is available for '+t.evidenceId+'.':t.title;
  const reason=missing?'Without the original record, this proposal cannot enter the shortlist. Restore the record to test it again.':t.reason;
  $('detail').innerHTML='<div class="meta">'+t.evidenceId+' / '+t.sector+'<span>'+(match?'SAMPLE SCORE '+t.score+'/100':'UNRANKED')+'</span></div><h3>'+t.name+'</h3>'+
   '<aside class="'+(match?'':'bad')+'"><div class="label">'+outcome.toUpperCase()+'</div><b>'+caption+'</b><small>'+(missing?'':t.source+' · '+date)+'</small>'+
   '<button id="toggle">'+(missing?'Restore source':'Remove source')+'</button></aside>'+
   '<strong>What the evidence supports</strong><p>'+reason+'</p><strong>Next research step</strong><p>'+t.next+'</p>'+
   '<div class="tools"><button id="save">'+(saved.has(i)?'Unsave topic':'Save topic')+'</button><button class="primary" id="export">Download brief ↓</button></div>';
  $('toggle').onclick=()=>{missing?removed.delete(i):removed.add(i);render();$('toggle').focus({preventScroll:true})};
  $('save').onclick=()=>{saved.has(i)?saved.delete(i):saved.add(i);render();($('save')||$('reset')).focus({preventScroll:true})};
  $('export').onclick=()=>{
    const text=['SignalDesk | Synthetic research example',t.name+' / '+t.sector,outcome,caption,missing?'':t.source+' · '+date,reason,t.next,t.question].join('\n\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download='SignalDesk-'+t.evidenceId+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  };
}
$('sector').onchange=render;
$('saved').onclick=()=>{savedOnly=!savedOnly;render()};
render();
