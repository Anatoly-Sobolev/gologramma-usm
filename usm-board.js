(() => {
  "use strict";
  const data = JSON.parse(document.querySelector("#data").textContent);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const roles = [
    ["Участник", [["s1","Начать и войти"],["s2","Читать и откликаться"],["s3","Подготовиться"],["s4","Записать"],["s5","Проверить и выбрать согласие"],["s6","Сохранить или поделиться"],["s7","Вернуться к материалам"],["x","Сквозные сценарии"],["extra","Прогресс и вклад"]]],
    ["Исследователь", [["r1","Найти доступную историю"],["r2","Изучить текст и согласие"]]],
    ["Администратор", [["a1","Войти"],["a2","Модерировать"],["a3","Вести альманах"],["a4","Анализировать"],["a5","Управлять данными"]]]
  ];
  const fields = ["search","role","phase"].map(id => document.getElementById(id));
  const [search,role,phase] = fields;
  const catalog=document.getElementById("stories");
  const count=document.getElementById("count");
  const notes={
    "ИС-08":"Требуется проверка: как обрабатывается отсутствие явного выбора, в том числе в старых версиях клиента; отдельно согласовать отзыв согласия.",
    "ИС-19":"Требуется проверка: какой режим публикации включён на действующем сервере.",
    "ИС-44":"Доступ через подключённый сервис; включение свободного диалога в объём сдачи сверить с PO.",
    "ИС-61":"Вход через VK ID в этой карте относится к Android.",
    "ИС-77":"Текущая кнопка подачи относится к сохранённой личной истории. Повторную подачу отклонённого экземпляра не считать доступной функцией.",
    "ИС-67":"Нужна повторная проверка в релизном окружении: при прежней проверке наблюдался тайм-аут."
  };
  const openIds=new Set();
  const idOf=s => "story-"+s.id.split("-")[1];
  const simplify = v => v.toLowerCase().replace(/ё/g,"е").replace(/[‐‑‒–—−]/g,"-");
  function card(s) {
    const d=el("details","story");d.id=idOf(s);d.open=openIds.has(d.id);
    d.addEventListener("toggle",()=>d.open ? openIds.add(d.id) : openIds.delete(d.id));
    const sum=el("summary");
    sum.append(el("span","story-id",s.id), el("span","story-title",s.title), el("span",s.candidate?"badge candidate":"badge",s.candidate?"К сверке объёма":"Рабочий набор"));
    d.append(sum);
    const body=el("div","story-body");
    body.append(el("h5",null,"Потребность"),el("p",null,s.goal),el("h5",null,"Что происходит"),el("p",null,s.result));
    if(notes[s.id]) body.append(el("p","notice",notes[s.id]));
    if(s.spr.length) body.append(el("p","fine","Отметки спринтов в предыдущей карте: "+s.spr.join(", ")+". Это не плановый или фактический спринт в ICE."));
    const link=el("a","permalink","Ссылка на эту историю");link.href="#"+d.id;body.append(link);
    d.append(body);return d;
  }
  function render() {
    const words=simplify(search.value.trim()).split(/\s+/).filter(Boolean);
    const filtered=data.filter(s=>(!role.value||role.value===s.role)&&(!phase.value||(phase.value==="candidate")===Boolean(s.candidate))&&words.every(w=>simplify([s.id,s.title,s.goal,s.result,s.role].join(" ")).includes(w)));
    count.textContent="Найдено: "+filtered.length+" из "+data.length;
    catalog.replaceChildren();
    if(!filtered.length){catalog.append(el("p","notice","Ничего не найдено. Попробуйте другое слово или сбросьте фильтры."));return;}
    for(const [name, stages] of roles){
      const inRole=filtered.filter(s=>s.role===name);
      if(!inRole.length) continue;
      const group=el("section","group");
      group.append(el("h3",null,name+" · "+inRole.length));
      for(const [key,label] of stages){
        const inStage=inRole.filter(s=>s.stage===key);
        if(!inStage.length) continue;
        const sub=el("div","story-stage");
        sub.append(el("h4",null,label));
        sub.append(...inStage.map(card));group.append(sub);
      }
      catalog.append(group);
    }
  }
  function showStory(id,moveFocus) {
    if(!/^story-\d{2}$/.test(id))return;
    if(!document.getElementById(id)){
      if(!data.some(s=>idOf(s)===id))return;
      fields.forEach(x=>x.value="");render();
    }
    const detail=document.getElementById(id);if(!detail)return;
    detail.open=true;openIds.add(id);
    if(moveFocus) detail.querySelector("summary").focus({preventScroll:true});
    detail.scrollIntoView({block:"start"});
  }
  fields.forEach(x=>x.addEventListener(x===search?"input":"change",render));
  document.getElementById("reset").addEventListener("click",()=>{fields.forEach(x=>x.value="");render();search.focus();});
  document.addEventListener("click",e=>{const a=e.target.closest('a[href^="#story-"]');if(a&&a.hash===location.hash){e.preventDefault();showStory(a.hash.slice(1),true);}});
  window.addEventListener("hashchange",()=>showStory(location.hash.slice(1),true));
  render();showStory(location.hash.slice(1),false);
})();