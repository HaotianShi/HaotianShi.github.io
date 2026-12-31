(() => {
  'use strict';
  const $ = (q, root = document) => root.querySelector(q);
  const $$ = (q, root = document) => Array.from(root.querySelectorAll(q));
  const head = $('.head'), menu = $('.menu'), lang = $('.lang');
  const page = $('.interior')?.dataset.path || '/';
  let zh = false, refresh = () => {};
  try { zh = localStorage.getItem('hs-ui') === 'zh'; } catch {}
  const tr = (english, chinese) => zh ? chinese : english;
  const titleMap = {'/experiences/':'教育与工作经历','/team/':'课题组成员','/research/':'研究方向','/publications/':'学术成果','/teaching/':'教学与报告','/awards/':'荣誉与奖励','/projects/':'科研项目','/services/':'学术服务'};
  const localize = () => {
    document.documentElement.lang = tr('en','zh-CN');
    $$('[data-zh]').forEach(el => {
      if (!el.dataset.en) el.dataset.en = el.textContent;
      el.textContent = tr(el.dataset.en,el.dataset.zh);
    });
    lang.setAttribute('aria-label',tr('Switch to Chinese','切换到英文'));
    lang.querySelector('span').lang = tr('zh-CN','en');
    menu.setAttribute('aria-label',tr('Menu','导航菜单'));
    refresh();
  };
  if (titleMap[page]) $('.interior h1').dataset.zh = titleMap[page];
  $$('.nav a').forEach(el => {
    if (el.pathname === location.pathname.replace(/index\.html$/,'') || el.pathname === page) el.setAttribute('aria-current','page');
  });
  function expand(open) {
    head.classList.toggle('expanded',open);
    menu.setAttribute('aria-expanded',String(open));
  }
  menu.onclick = () => expand(!head.classList.contains('expanded'));
  document.addEventListener('click', e => {
    if(!head.contains(e.target) || e.target.closest('.nav a')) expand(false);
  });
  document.addEventListener('keydown',e => {
    if(e.key === 'Escape'){
      if(head.classList.contains('expanded')){ expand(false); menu.focus(); }
    }
  });
  lang.onclick = () => {
    zh = !zh;
    try { localStorage.setItem('hs-ui',tr('en','zh')); } catch {}
    localize();
  };
  if(page === '/publications/') {
    const types = [['All','全部'],['Journals','期刊'],['Conferences','会议'],['Patents','专利'],['Standards','标准指南']];
    const panel = $('.searchbox'), query = $('.search input'), year = $('.year select'), status = $('.results span');
    const groups = $$('.document > ol').map((list,i) => {
      const heading = $$('.document > h2')[i];
      const items = $$(':scope > li',list).map(el => {
        const value = el.textContent.trim().replace(/\s+/g,' ');
        const y = value.match(/[（(]((?:19|20)\d\d)[)）]/)?.[1] || '';
        el.dataset.year = y;
        return {el, y, text:value.toLowerCase().normalize('NFKC')};
      });
      return {list,heading,items};
    });
    const years = [...new Set(groups.flatMap(g => g.items.map(t => t.y)).filter(Boolean))].sort().reverse();
    years.forEach(y => year.add(new Option(y,y)));
    const params = new URLSearchParams(location.search);
    query.value = params.get('q') || '';
    if (years.includes(params.get('year'))) year.value=params.get('year');
    let active = Math.max(0, types.findIndex(([en])=>en.toLowerCase()===params.get('type')));
    const buttons = types.map(([en,cn],i) => {
      const el = document.createElement('button');
      el.type='button'; el.textContent=en; el.dataset.zh=cn;
      el.onclick=()=>{active=i; update(true);};
      $('.kinds').append(el); return el;
    });
    function update(write) {
      const words = query.value.normalize('NFKC').toLowerCase().trim().split(/\s+/);
      let count=0;
      groups.forEach(({list,items,heading},i)=>{
        let n=0;
        for(const item of items){
          const show=(!active || active===i+1) && (!year.value || item.y===year.value) && words.every(w=>item.text.includes(w));
          item.el.hidden=!show;
          if(show)n++;
        }
        count+=n; list.hidden=heading.hidden=n===0;
      });
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(active===i)));
      status.textContent=count===0?tr('No matches. Try another keyword or year.','没有匹配的成果，请更换关键词或年份。'):tr(count+' '+(count===1?'entry':'entries'),'共 '+count+' 条成果');
      $('.reset').hidden=!(query.value || year.value || active);
      if(write){
        const u=new URL(location.href);u.hash='';
        for(const [key,value] of [['year',year.value],['q',query.value],['type',active?types[active][0].toLowerCase():'']]){
          if(value)u.searchParams.set(key,value);else u.searchParams.delete(key);
        }
        try {history.replaceState({},'',u);}catch{}
      }
    }
    query.oninput=year.onchange=()=>update(true);
    $('.reset').onclick=()=>{active=0;year.value=query.value='';update(true);query.focus();};
    refresh=()=>{
      query.placeholder=tr(innerWidth<600?'Search':'Search by title, author, venue or keyword','按题名、作者、期刊或关键词检索');
      query.setAttribute('aria-label',tr('Search publications','检索学术成果'));
      year.setAttribute('aria-label',tr('Year','年份'));
      update(false);
    };
    panel.hidden=false;
  }
  if(page === '/research/') {
    const doc = $('.document');
    const links = [['behavior','Driving behavior','驾驶行为建模与预测'],['cav-control','Vehicle control','智能网联汽车控制'],['traffic-management','Traffic management','交通管理与控制'],['hmi','Human–machine interaction','智能驾驶人机交互'],['scene-testing','3D scenes & testing','三维场景生成与测试']];
    const container=document.createElement('div'), nav=document.createElement('nav');
    nav.className='index';nav.setAttribute('aria-label','Research areas');
    container.className='with-index';doc.before(container);container.append(doc,nav);
    links.forEach(([id,en,cn])=>{
      const a=document.createElement('a');a.href='#'+id;a.textContent=en;a.dataset.zh=cn;
      nav.append(a);
    });
    const setLink=()=>{
      const key=links.filter(([id])=>document.getElementById(id)?.getBoundingClientRect().top < 165).pop();
      $$('.index a').forEach(el=>{
        if(key && el.hash==='#'+key[0])el.setAttribute('aria-current','location');else el.removeAttribute('aria-current');
      });
    };
    addEventListener('scroll',setLink,{passive:true});
    $$('.tab-panel p').forEach((el,i)=>{
      const img=$('img',el);
      if(!img || el.textContent.trim().length<480 || $('a',el))return;
      el.id='abstract-'+i;
      const b=document.createElement('button');
      b.className='abstract-control';b.type='button';b.setAttribute('aria-controls',el.id);
      const change = open=>{
        el.classList.toggle('folded',!open);
        b.setAttribute('aria-expanded', String(open));
        b.dataset.en=open?'Show less':'Read full abstract';
        b.dataset.zh=open?'收起摘要':'展开完整摘要';
        b.textContent=tr(b.dataset.en,b.dataset.zh);
      };
      change(false);
      b.onclick=()=>{
        const top=el.getBoundingClientRect().top;
        change(el.classList.contains('folded'));
        if(el.classList.contains('folded') && top < 0) el.previousElementSibling?.scrollIntoView();
      };
      el.after(b);
    });
    function jump(){
      const el=document.getElementById(location.hash.slice(1));
      if(el)el.scrollIntoView({block:'start'});
      setLink();
    }
    addEventListener('load',jump,{once:true});
    addEventListener('hashchange',jump);
  }
  localize();
})();
