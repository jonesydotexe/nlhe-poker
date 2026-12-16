'use strict';
function navigate(page){let target=['learn','review'].includes(page)?'view-'+page:page;document.querySelectorAll('[data-view]').forEach(s=>s.hidden=s.id!==target);document.querySelectorAll('nav [data-page]').forEach(b=>b.setAttribute('aria-current',b.dataset.page===page?'page':'false'));}document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>navigate(b.dataset.page));document.getElementById('start').onclick=()=>{if(!launched){launched=true;sync_exam();}document.getElementById('game').hidden=false;document.getElementById('lobby').hidden=true;};navigate('home');sync_exam();

function select_training(texture){if(launched&&!g.done&&!confirm('Abandon current solo hand?'))return;g=new engine.game(engine.secure_random,texture,texture?{rdi:true,stack:Number($('qt7_stack').value)*100,position:$('qt7_position').value||null}:{});launched=true;start();$('game').hidden=false;$('lobby').hidden=true;$('training_mode').textContent=texture?'rdi training · '+texture+' · conditioned deck':'random deck · solo training';}
$('qt7_start').onclick=()=>select_training($('qt7_texture').value);$('random_mode').onclick=()=>select_training(null);

// Keep manual fragment navigation native (including history and keyboard activation).
function centre_manual_fragment(hash){
  const target=document.getElementById(hash.slice(1));
  if(!target||!target.closest('#manual')||!target.getClientRects().length)return;
  const heading=target.matches('article')?target.querySelector('h2,h3,h4'):null;
  (heading||target).scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
}
window.addEventListener('hashchange',()=>centre_manual_fragment(location.hash));
document.getElementById('manual').addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#manual-"]');
  if(!link||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  if(link.hash===location.hash)requestAnimationFrame(()=>centre_manual_fragment(link.hash));
});
