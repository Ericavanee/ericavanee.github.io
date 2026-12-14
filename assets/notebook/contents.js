const sections=[...document.querySelectorAll('.prose section[id]')];
const links=[...document.querySelectorAll('.contents a')];
function mark(){let current=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.32).pop()||sections[0];if(innerHeight+scrollY>=document.documentElement.scrollHeight-2)current=sections.at(-1);links.forEach(a=>{if(a.hash==='#'+current.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
if(sections.length){mark();addEventListener('scroll',mark,{passive:true})}
