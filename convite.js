import {setupAudio, countdownText} from './experiencia.js?v=4.4';
import {icon, normalize, copyText} from './componentes.js?v=4.4';

const app = document.querySelector('#app');
const load = async path => {
 const result = await fetch(path);
 if (!result.ok) throw new Error(path);
 return result.json();
};
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const go = (route, label, glyph) => `<button class="nav" type="button" data-go="${route}">${glyph ? `<span class="medal">${icon(glyph)}</span>` : ''}<span>${label}</span></button>`;
const external = (url, label, glyph) => `<a class="nav" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${glyph ? `<span class="medal">${icon(glyph)}</span>` : ''}<span>${label}</span></a>`;
const row = (route, title, detail, glyph) => `<button class="gift-row" type="button" data-go="${route}"><span class="medal">${icon(glyph)}</span><span><strong>${title}</strong><small>${detail}</small></span><span class="chevron" aria-hidden="true"></span></button>`;
const foot = (...items) => `<footer>${items.join('')}</footer>`;

async function init() {
 const [c,catalog] = await Promise.all([load('./config.json?v=4.4'),load('./enxoval.json?v=4.4')]);
 const home = () => go('invitation','Voltar ao convite');
 const gifts = () => go('gifts','Voltar aos presentes');
 const eventDate = new Date(c.dataISO);
 const dateFormat = options => new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',...options});
 const dateParts = Object.fromEntries(dateFormat({day:'numeric',month:'long',year:'numeric',weekday:'long'}).formatToParts(eventDate).map(({type,value})=>[type,value]));
 const {day:dia,month:mes,year:ano,weekday:semana} = dateParts;
 c.data = dateFormat({day:'numeric',month:'long',year:'numeric'}).format(eventDate);
 const timeParts = Object.fromEntries(dateFormat({hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(eventDate).map(({type,value})=>[type,value]));
 c.horarios.oficial = Number(timeParts.hour)+'h'+(timeParts.minute==='00'?'':timeParts.minute);
 const fill = text => esc(text).replaceAll('&lt;br/&gt;','<br>').replace(/\{(prazo|chegada|oficial)\}/g, (_, key) => esc(key === 'prazo' ? c.prazo : c.horarios[key]));
 const title = (text, style='script') => `<h1 tabindex="-1" class="${style}">${text}</h1>`;
 const guideHome = () => go('guest-guide','Voltar às orientações');
 const special = (key) => {
  const data = c.orientacoesEspeciais[key];
  const labels = {chegada:'Chegada',ensaio:'Ensaio',cortejo:'Cortejo',observacoes:'Observações',tonalidade:'Tonalidade',comprimento:'Comprimento',modelo:'Modelo',acessorios:'Acessórios'};
  const extras = Object.entries(labels).filter(([field])=>data[field]);
  return `${title(esc(data.titulo))}<p>${esc(data.texto)}</p>
  <img class="attire" src="assets/${key}.webp?v=4.4" alt="${esc(data.alt)}">
  <h2>Traje do cortejo</h2><p>${esc(data.traje)}</p>
  ${data.detalhes.map(detail=>`<p>${esc(detail)}</p>`).join('')}
  ${data.calcado?`<p class="note">${esc(data.calcado)}</p>`:''}
  <h2 class="palette-title">${esc(data.paletaTitulo)}</h2>
  <ul class="swatches">${c.paletaCortejo.map(({nome,hex})=>`<li><span style="background:${esc(hex)}" aria-hidden="true"></span>${esc(nome)}</li>`).join('')}</ul><p class="note">${esc(c.notaPaletaCortejo)}</p>
  ${extras.length?`<dl class="attire-details">${extras.map(([field,label])=>`<dt>${label}</dt><dd>${esc(data[field])}</dd>`).join('')}</dl>`:''}${foot(guideHome(),home())}`;
 };
 setupAudio(c.trilha);
 const views = {
  cover: () => `<div class="envelope"><div class="letter"><span class="script">${esc(c.casal)}</span></div><div class="envelope-top"></div><div class="envelope-bottom"></div><div class="envelope-seal"></div><p class="cover-phrase">Uma história de amor<br>escrita por Deus.</p><div class="cover-names">${title(esc(c.casal))}<p>${esc(c.data)}</p></div><button class="seal-hit" data-open aria-label="Abrir convite pelo lacre"></button><button class="open-label" data-open>Toque no lacre para abrir</button></div>`,
  invitation: () => `<p class="eyebrow">Com a bênção de Deus e de nossas famílias</p>${title(esc(c.casal))}<img class="portrait" src="${esc(c.foto)}" width="600" height="900" alt="Maria e Kaio juntos"><blockquote>“${esc(c.versiculo)}”<cite>${esc(c.referencia)}</cite></blockquote><p>${esc(c.convite)}</p><div class="date"><span>${mes}</span><div><span>${semana}</span><strong>${dia}</strong><span>às ${esc(c.horarios.oficial)}</span></div><span>${ano}</span></div><p class="venue">${esc(c.local)}<br><small>${esc(c.localidade)}</small></p>${c.contador?'<p class="countdown" id="countdown" aria-label="Contagem regressiva para o casamento"></p>':''}<nav class="main-nav" aria-label="Menu do convite">${go('location','Como chegar','pin')}${external(c.rsvp,'Confirmar presença','check')}${go('gifts','Presentes','gift')}${go('guest-guide','Orientações','book')}</nav><p class="note">Confirme até ${esc(c.prazo)}${c.prazoProvisorio?' · prazo provisório':''}.</p>${external(c.whatsapp,'Dificuldades? Fale pelo WhatsApp')}`,
  location: () => `${title('Local do casamento')}<p class="venue">${esc(c.local)}<br><small>Bairro ${esc(c.bairro)}<br>${esc(c.localidade)} · CEP ${esc(c.cep)}</small></p><p>${esc(c.data)} · às ${esc(c.horarios.oficial)}</p><aside class="arrival"><span class="medal">${icon('clock')}</span><h2>Chegue às ${esc(c.horarios.chegada)}</h2><p>${fill(c.pontualidade)}</p><p>A chácara tem uma única entrada.</p></aside><p>Escolha seu aplicativo de navegação.</p><nav class="maps" aria-label="Aplicativos de navegação">${[[c.maps,'Google Maps','maps.png'],[c.waze,'Waze','waze.svg']].map(([url,name,img])=>`<a class="nav" target="_blank" rel="noopener noreferrer" href="${esc(url)}"><span class="medal"><img src="assets/${img}" alt="" width="30" height="30"></span>${name}</a>`).join('')}</nav>${foot(home())}`,
  gifts: () => `${title('Sobre presentear','editorial')}<p class="eyebrow">Com carinho, para o nosso novo lar</p><p>${fill(c.presentes_intro)}</p><nav aria-label="Opções de presentes">${row('pix','Presentear via Pix','Uma contribuição com valor livre','qr')}${row('gift-list','Lista virtual de presentes','Escolha seu presente no Casar.com','gift')}${row('trousseau','Enxoval de casa nova','Sugestões de presentes físicos','home')}</nav><p class="signature">Com amor, ${esc(c.casal)}</p>${foot(home())}`,
  pix: () => `${title('Presentear via Pix')}<p>Escaneie o QR Code no aplicativo do seu banco e escolha o valor que desejar.</p><img class="qr" src="assets/pix.png" width="270" height="270" alt="QR Code Pix para presentear os noivos"><p class="eyebrow">Favorecido</p><p><strong>${esc(c.pix.titular)}</strong></p><p class="key">${esc(c.pix.chave)}</p><div class="copy-actions"><button type="button" data-copy="chave">Copiar chave Pix</button>${c.pixCodigo?'<button type="button" data-copy="payload">Copiar código Pix</button>':''}</div><p id="copy-status" role="status"></p><div id="copy-fallback" hidden><label for="pix-manual">Copiar manualmente</label><textarea rows="4" readonly id="pix-manual"></textarea></div><p class="note">Confira o nome do favorecido antes de concluir o pagamento.</p>${foot(gifts())}`,
  'gift-list': () => `${title('Lista virtual de presentes')}<p>${fill(c.lista_texto)}</p>${external(c.lista,'Acessar lista virtual','gift')}${foot(gifts())}`,
  trousseau: () => `${title('Enxoval de casa nova')}<p>Cada detalhe do nosso novo lar carrega um sonho. Para quem quiser nos presentear, reunimos sugestões para o início da nossa vida a dois.</p><nav class="categories" aria-label="Categorias do enxoval">${catalog.map(cat=>go('trousseau/'+cat.id,esc(cat.nome),cat.id)).join('')}</nav><div class="filters"><label for="search">Pesquisar produto</label><input id="search" type="search" autocomplete="off" placeholder="Ex.: xícara"><label for="category">Categoria</label><select id="category"><option value="">Todas as categorias</option>${catalog.map(cat=>`<option value="${cat.id}">${esc(cat.nome)}</option>`).join('')}</select><button type="button" id="clear">Limpar pesquisa</button></div><p id="result-count" role="status"></p><div id="results"></div><p>${fill(c.fisicos)}</p>${foot(go('trousseau','Menu do enxoval'),gifts(),home())}`,
  'guest-guide': () => `${title('Orientações')}<nav aria-label="Escolha as orientações">${row('guest-general','Todos os convidados','Informações para o dia da celebração','people')}${row('padrinhos','Padrinhos','Traje e orientações especiais','rings')}${row('madrinhas','Madrinhas','Traje e referências de tons','dress')}</nav>${foot(home())}`,
  padrinhos: () => special('padrinhos'),
  madrinhas: () => special('madrinhas'),
  'guest-general': () => `${title('Orientações aos convidados')}<p>${fill(c.manual_intro)}</p><ol class="guide">${c.manual.map(([heading,body],i)=>`<li><span class="medal">${icon(['check','people','clock','dress','dress','dress','phone','rings'][i])}</span><div><h2>${esc(heading.replace(/^\d+\s*—\s*/,''))}</h2><p>${fill(body.replace(/<\/?i>/g,''))}</p>${i===4&&c.orientacaoComplementarCortejo?`<p>${esc(c.orientacaoComplementarCortejo)}</p>`:''}${i===5?'<img src="assets/trajes.webp" width="900" height="600" alt="Três exemplos de traje esporte fino: camisa com alfaiataria, vestido midi e macacão"><p><strong>Sugestões para eles.</strong> Camisa social, calça de alfaiataria e calçados apropriados. Blazer e gravata opcionais.</p><p><strong>Sugestões para elas.</strong> Vestidos midi ou longos, conjuntos elegantes ou macacões de alfaiataria com calçados apropriados.</p>':''}</div></li>`).join('')}</ol><p class="script closing">${esc(c.casal)}</p>${foot(external(c.rsvp,'Confirmar presença'),external(c.whatsapp,'WhatsApp'),guideHome(),home())}`
 };

 let serial=0, current=null, opening=null, timer=null;
 const scrollPositions=new Map(), queries=new Map();
 const valid = route => Object.hasOwn(views,route) || catalog.some(cat=>route==='trousseau/'+cat.id);
 const routeURL = route => route==='cover' ? location.pathname+location.search : '#'+route;
 const readRoute = () => location.hash.slice(1)||'cover';
 const save = () => {
  if (!current) return;
  scrollPositions.set(current.id,scrollY);
  if (current.route.startsWith('trousseau')) queries.set(current.id,document.querySelector('#search')?.value||'');
 };
 history.scrollRestoration='manual';

 function render(route,id,restore=false) {
  clearTimeout(opening);opening=null;clearInterval(timer);
  current={route,id};
  const base=route.split('/')[0];
  app.innerHTML=`<section class="screen ${base}" aria-label="${base==='cover'?'Envelope':'Convite de Maria e Kaio'}">${views[base]()}</section>`;
  app.setAttribute('aria-busy','false');
  document.body.classList.toggle('on-cover',base==='cover');
  if(base==='trousseau') setupCatalog(route,id);
  const countdown=document.querySelector('#countdown');
  if(countdown){
   const tick=()=>{countdown.textContent=countdownText(eventDate.getTime());};
   tick();
   timer=setInterval(tick,1000);
  }
  app.querySelector('h1')?.focus({preventScroll:true});
  window.scrollTo(0,restore?(scrollPositions.get(id)||0):0);
 }

 function navigate(route) {
  save();
  const id=++serial;history.pushState({id},'',routeURL(route));render(route,id);
 }
 function handleHistory() {
  const requested=readRoute();
  const route=requested==='trousseau/utilities'?'trousseau':valid(requested)?requested:'cover';
  const id=history.state?.id??++serial;
  if(current?.route===route && current?.id===id && requested===route) return;
  save();
  history.replaceState({id},'',routeURL(route));render(route,id,true);
 }
 function setupCatalog(route,id) {
  const input=app.querySelector('#search'), select=app.querySelector('#category');
  input.value=queries.get(id)||'';
  select.value=route.split('/')[1]||'';
  const update=()=>{
   const needle=normalize(input.value);
   const matches=catalog.filter(cat=>!select.value||cat.id===select.value).map(cat=>({...cat,itens:cat.itens.filter(item=>normalize(item.nome).includes(needle))})).filter(cat=>cat.itens.length);
   const count=matches.reduce((sum,cat)=>sum+cat.itens.length,0);
   app.querySelector('#result-count').textContent=count===1?'1 resultado':`${count} resultados`;
   app.querySelector('#results').innerHTML=count?matches.map(cat=>`<section class="product-group"><h2>${esc(cat.nome)}</h2>${cat.observacao?`<p class="note">${esc(cat.observacao)}</p>`: ''}<ul>${cat.itens.map(item=>`<li data-item="${esc(item.id)}">${esc(item.nome)}</li>`).join('')}</ul></section>`).join(''):'<p>Nenhum produto encontrado. Tente outro termo ou limpe a pesquisa.</p>';
  };
  input.addEventListener('input',update);
  const changeCategory=route=>{const query=input.value;navigate(route);const next=app.querySelector('#search');next.value=query;next.dispatchEvent(new Event('input'));return next;};
  select.addEventListener('change',()=>{changeCategory(select.value?'trousseau/'+select.value:'trousseau');app.querySelector('#category').focus();});
  app.querySelector('#clear').onclick=()=>{input.value='';update();input.focus();};
  update();
 }
 app.addEventListener('click',event=>{
  const action=event.target.closest('button');
  if(!action)return;
  if(action.hasAttribute('data-open')){
   if(opening)return;
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){navigate('invitation');return;}
   app.querySelector('.envelope').classList.add('opening');
   opening=setTimeout(()=>navigate('invitation'),810);
  }else if(action.dataset.go)navigate(action.dataset.go);
  else if(action.dataset.copy)copyText(c.pix[action.dataset.copy],app.querySelector('#copy-status'),app.querySelector('#copy-fallback'));
 });
 addEventListener('popstate',handleHistory);addEventListener('hashchange',handleHistory);
 handleHistory();
}
init().catch(error=>{
 console.error(error);
 app.setAttribute('aria-busy','false');
 app.innerHTML='<p role="alert">Não foi possível carregar o convite. Recarregue a página pelo endereço do site.</p>';
});
