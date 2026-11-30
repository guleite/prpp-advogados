/* Popup "O caminho": cada resposta é um ramo da linha, que leva ao sócio da área e ao WhatsApp.
   TROCAR antes de publicar em definitivo: */
const PRPP_WHATSAPP = '5561000000000';   // número do escritório, só dígitos, com 55 + DDD
const PRPP_LEAD_ENDPOINT = '';           // opcional: URL que recebe o contato em JSON (CRM, planilha)

(function () {
  const d = document, cx = d.getElementById('caminho');
  if (!cx) return;
  const $ = (s, c = cx) => c.querySelector(s), $$ = (s, c = cx) => [...c.querySelectorAll(s)];
  const palco = $('.cam__palco'), trilha = $('.cam__trilha'), riscos = $$('.cam__emb .r');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap && !calmo ? window.gsap : null;
  const largo = () => innerWidth >= 900;

  /* ---------- conteúdo ---------- */
  const O = (id, t, x = {}) => ({ id, t, ...x });
  const SOCIOS = {
    leonardo: ['Leonardo Pinheiro', 'Direito Público e Empresarial'],
    mariana: ['Mariana Roberg', 'Advocacia criminal'],
    warllen: ['Warllen Paraguassu', 'Família, Sucessões e Cível'],
    diogo: ['Diogo Ponzi', 'Advocacia criminal']
  };
  const QUEM = [O('mim', 'para mim'), O('familiar', 'para um familiar'), O('empresa', 'para a minha empresa'), O('entidade', 'para uma entidade')];
  const AREA = [
    O('penal', 'Direito Penal', { socios: ['mariana', 'diogo'] }),
    O('publico', 'Direito Público', { r: 'Direito Público e Administrativo', socios: ['leonardo', 'diogo'] }),
    O('civel', 'Família, Sucessões ou Cível', { socios: ['warllen'] }),
    O('empresas', 'Empresas, Tributos ou Trabalho', { socios: ['leonardo', 'warllen'] }),
    O('nao_sei', 'uma área que ainda não sei definir', { r: 'Ainda não sei', socios: ['leonardo', 'mariana', 'warllen', 'diogo'] })
  ];
  const EXP = O('explicar', 'prefiro explicar a situação na conversa');
  const SIT = {
    penal: [
      O('prisao', 'há prisão ou flagrante neste momento', { urg: 1 }),
      O('intim', 'recebi uma intimação ou soube de um inquérito', { o: 'houve intimação ou inquérito' }),
      O('denuncia', 'já respondo a processo criminal', { o: 'já existe processo criminal em curso' }),
      O('audiencia', 'há audiência ou júri marcado'),
      O('recurso', 'quero recorrer de uma decisão', { o: 'é preciso recorrer de uma decisão' }),
      O('execucao', 'a pena está em execução'),
      O('vitima', 'fui vítima e quero orientação', { o: 'houve um crime e buscamos orientação como vítima' }),
      EXP],
    publico: [
      O('improb', 'há ação de improbidade administrativa'),
      O('pad', 'há processo administrativo ou disciplinar'),
      O('tc', 'há questão no Tribunal de Contas'),
      O('licit', 'o assunto é licitação ou contrato público'),
      O('ato', 'quero questionar um ato ou uma lei', { o: 'é preciso questionar um ato ou uma lei' }),
      O('ts', 'represento uma entidade do Terceiro Setor', { o: 'o assunto envolve o Terceiro Setor' }),
      EXP],
    civel: [
      O('familia', 'o assunto é divórcio, guarda ou alimentos'),
      O('invent', 'preciso tratar de inventário ou partilha', { o: 'é preciso tratar de inventário ou partilha' }),
      O('imob', 'há questão imobiliária ou de condomínio'),
      O('consumo', 'há problema em relação de consumo'),
      O('acordo', 'quero resolver por acordo, sem processo', { o: 'o desejo é resolver por acordo, sem processo' }),
      EXP],
    empresas: [
      O('contrato', 'o assunto é contrato ou sociedade'),
      O('tributo', 'há cobrança ou dúvida tributária'),
      O('trab', 'há ação ou questão trabalhista'),
      O('assess', 'procuro assessoria contínua'),
      EXP],
    nao_sei: [EXP, O('urgente', 'o assunto é urgente', { urg: 1 }), O('doc', 'recebi um documento e não sei o que fazer')]
  };
  const PRAZO = [O('dias', 'há prazo correndo nos próximos dias', { p: 2 }), O('aud', 'há audiência ou julgamento marcado', { p: 2 }), O('sem', 'não há data definida'), O('ns', 'ainda não sei dizer')];
  const FORMA = [O('pres', 'presencialmente, em Brasília'), O('video', 'por vídeo'), O('tel', 'por telefone'), O('msg', 'por mensagem')];

  const PASSOS = [
    { k: 'quem', c: 'Para quem', q: 'A orientação é para quem?', ops: () => QUEM },
    { k: 'area', c: 'Área', q: 'O assunto é de qual área?', n: 'Se não souber, tudo bem: a equipe identifica na conversa.', ops: () => AREA },
    { k: 'situacao', c: 'Situação', q: 'O que está acontecendo?', n: 'Escolha o que mais se aproxima. Os detalhes ficam para a conversa.', ops: () => SIT[r.area] || SIT.nao_sei },
    { k: 'prazo', c: 'Prazo', q: 'Existe algum prazo ou data marcada?', ops: () => PRAZO },
    { k: 'forma', c: 'Conversa', q: 'Como prefere conversar?', ops: () => FORMA },
    { k: 'nome', c: 'Nome', q: 'Como podemos chamar você?', tipo: 'nome' },
    { k: 'tel', c: 'WhatsApp', q: 'Qual é o seu WhatsApp?', tipo: 'tel' }
  ];

  let r = {}, socio = '', atual = '', foco = null, aberto = false, resumo = '', est = null, movendo = false, anim = null, link = '';
  const conclui = () => { if (anim && anim.progress() < 1) anim.progress(1); };

  const passo = k => PASSOS.find(p => p.k === k);
  const indice = k => { const i = PASSOS.findIndex(p => p.k === k); return i < 0 ? 99 : i; };
  const opt = k => { const p = passo(k); return p && p.ops ? p.ops().find(o => o.id === r[k]) : null; };
  const variante = (k, o) => k === 'situacao' && r.quem && r.quem !== 'mim' && o.o ? o.o : o.t;
  const dito = k => {
    if (!r[k]) return '';
    if (k === 'nome' || k === 'tel') return r[k];
    const o = opt(k); return o ? variante(k, o) : '';
  };
  const maiuscula = t => t.charAt(0).toUpperCase() + t.slice(1);
  const rotulo = (k, o) => maiuscula(k === 'area' ? (o.r || o.t) : variante(k, o));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mensagem = () => `Meu nome é ${dito('nome')}. Busco orientação ${dito('quem')} em ${dito('area')}, pois ${dito('situacao')}. Sobre datas, ${dito('prazo')}. Prefiro conversar ${dito('forma')} e meu WhatsApp é ${dito('tel')}.`;
  const mascara = v => {
    const n = v.replace(/\D/g, '').slice(0, 11);
    if (n.length > 6) return `(${n.slice(0, 2)}) ${n.slice(2, n.length > 10 ? 7 : 6)}-${n.slice(n.length > 10 ? 7 : 6)}`;
    if (n.length > 2) return `(${n.slice(0, 2)}) ${n.slice(2)}`;
    return n;
  };
  const destino = () => {
    const a = opt('area');
    if (socio) { const k = Object.keys(SOCIOS).find(x => SOCIOS[x][0] === socio); if (k) return [k]; }
    return a ? a.socios : Object.keys(SOCIOS);
  };

  /* ---------- linha do rodapé e emblema ---------- */
  function pintaTrilha() {
    trilha.innerHTML = PASSOS.map(p => {
      const v = p.ops ? (opt(p.k) ? rotulo(p.k, opt(p.k)) : '') : (r[p.k] || '');
      const cl = (v ? 'feito' : '') + (p.k === atual ? ' aqui' : '');
      const miolo = `<small>${p.c}</small><b>${esc(v)}</b>`;
      return `<li class="${cl}"><i aria-hidden="true"></i>${v && atual !== 'ok' ? `<button type="button" data-ir="${p.k}" title="${esc(v)}" aria-label="Alterar ${p.c}: ${esc(v)}">${miolo}</button>` : `<span>${miolo}</span>`}</li>`;
    }).join('');
    const n = PASSOS.filter(p => r[p.k]).length / PASSOS.length;
    riscos.forEach((p, i) => { p.style.strokeDashoffset = 100 - 100 * Math.max(0, Math.min(1, n * 2 - i)); });
    cx.classList.toggle('is-cheia', n === 1);
  }

  /* ---------- estações ---------- */
  const SETA = '<svg aria-hidden="true"><use href="#i-seta"/></svg>', WA = '<svg aria-hidden="true"><use href="#i-wa"/></svg>';
  function monta(k) {
    const s = d.createElement('section'), p = passo(k);
    let tipo = 'ops', q = '', n = '', resto = '';
    if (k === 'fim') {
      tipo = 'fim';
      const a = opt('area'), ds = destino(), nomes = ds.map(x => SOCIOS[x][0]);
      q = ds.length > 2 ? 'A equipe identifica a área e indica quem acompanha.' : `O caminho leva a ${nomes.join(' e ')}.`;
      resto = `<ul class="est__r est__socios">${ds.map(x => `<li class="alvo"><img src="assets/img/rosto-${x}.webp" alt=""><span><b>${SOCIOS[x][0]}</b>${SOCIOS[x][1]}</span></li>`).join('')}</ul>
        <form class="est__f" novalidate>
          ${r.situacao === 'prisao' ? '<p class="aviso">Se puder, anote onde a pessoa está, o horário da prisão e o número da ocorrência.</p>' : ''}
          <p class="previa">${esc(mensagem())}</p>
          <label class="txt" for="f-resumo">Quer adiantar algo em uma linha? (opcional)</label>
          <input id="f-resumo" type="text" maxlength="180" autocomplete="off" placeholder="Só o essencial, sem nomes" value="${esc(resumo)}">
          <label class="ok"><input type="checkbox" id="f-ok"><span>Autorizo o uso destes dados para o retorno do escritório, conforme a <a href="privacidade.html" target="_blank" rel="noopener">política de privacidade</a>. O que você contar fica sob sigilo profissional.</span></label>
          <button class="btn btn--navy" type="submit">${WA}<span>Enviar pelo WhatsApp</span></button><p class="erro" role="alert"></p>
        </form>`;
    } else if (k === 'ok') {
      tipo = 'ok'; q = 'Sua mensagem está no WhatsApp. Falta só tocar em enviar.'; n = 'Se a conversa não abriu, use o botão “Abrir a conversa”.';
      resto = `<div class="est__r est__bts"><a class="btn btn--navy" href="${esc(link)}" target="_blank" rel="noopener">${WA}<span>Abrir a conversa</span></a><button type="button" class="op" data-fechar><span>Voltar ao site</span></button></div>`;
    } else if (p.tipo) {
      tipo = 'campo'; q = p.q;
      const tel = p.tipo === 'tel';
      resto = `<form class="est__campo" novalidate><div class="est__in1"><input type="${tel ? 'tel' : 'text'}" aria-labelledby="cq" autocomplete="${tel ? 'tel-national' : 'name'}" ${tel ? 'inputmode="tel" placeholder="(61) 90000-0000"' : 'maxlength="60" placeholder="Nome e sobrenome"'} value="${esc(r[k] || '')}"></div>
        <div class="est__in2"><button class="btn btn--navy" type="submit"><span>Continuar</span>${SETA}</button><p class="erro" role="alert"></p></div></form>`;
    } else {
      q = p.q; n = p.n || '';
      resto = `<div class="est__r ops" role="group" aria-labelledby="cq">${p.ops().map(o => `<button type="button" class="op alvo${o.urg ? ' op--urg' : ''}${r[k] === o.id ? ' is-on' : ''}" data-v="${o.id}"><span>${esc(rotulo(k, o))}</span></button>`).join('')}</div>`;
    }
    s.className = 'est est--' + tipo;
    s.innerHTML = `<div class="est__in"><svg class="est__fio" aria-hidden="true"></svg><div class="est__q"><h2 id="cq" tabindex="-1">${esc(q)}</h2></div>${n ? `<p class="est__n">${n}</p>` : ''}${resto}</div>`;
    liga(s, k, p);
    return s;
  }
  function liga(s, k, p) {
    if (k === 'fim') {
      const tx = $('#f-resumo', s);
      tx.addEventListener('input', () => { resumo = tx.value; });
      $('form', s).addEventListener('submit', e => {
        e.preventDefault();
        if (!$('#f-ok', s).checked) { $('.erro', s).textContent = 'Marque a autorização para enviar.'; $('#f-ok', s).focus(); return; }
        envia();
      });
    } else if (p && p.tipo) {
      const inp = $('input', s), er = $('.erro', s), tel = p.tipo === 'tel';
      inp.addEventListener('input', () => { er.textContent = ''; if (tel) inp.value = mascara(inp.value); });
      $('form', s).addEventListener('submit', e => {
        e.preventDefault();
        const v = inp.value.trim().replace(/\s+/g, ' ');
        if (tel && v.replace(/\D/g, '').length < 10) { er.textContent = 'Informe o número com DDD, por exemplo (61) 90000-0000.'; inp.focus(); return; }
        if (!tel && v.length < 2) { er.textContent = 'Escreva o seu nome para continuar.'; inp.focus(); return; }
        inp.blur(); conclui(); responde(k, v);
      });
    } else {
      $$('.op[data-v]', s).forEach((b, i) => {
        const acende = on => { const f = $$('.ramo', s)[i]; if (f) f.classList.toggle('on', on || b.classList.contains('is-on')); };
        b.addEventListener('pointerenter', () => acende(true)); b.addEventListener('pointerleave', () => acende(false));
        b.addEventListener('focus', () => acende(true)); b.addEventListener('blur', () => acende(false));
        b.addEventListener('click', () => { if (movendo || s !== est) return; conclui(); escolhe(s, k, b, i); });
      });
    }
  }

  /* ---------- a linha ---------- */
  const eixo = s => { const i = $('.est__in', s).getBoundingClientRect(); return $('.est__q', s).getBoundingClientRect().bottom - i.top; };
  function desenha(s) {
    const i = $('.est__in', s), b = i.getBoundingClientRect(), q = $('.est__q', s).getBoundingClientRect(), fio = $('.est__fio', s);
    const alvos = $$('.alvo', s).map(a => { const c = a.getBoundingClientRect(); return { x: c.left - b.left, y: c.top - b.top + c.height / 2, on: a.classList.contains('is-on') || s.classList.contains('est--fim') }; });
    let tronco, ramos;
    if (largo()) {
      const cy = Math.round(q.bottom - b.top) + .5, xs = q.right - b.left;
      tronco = `M0 ${cy}H${alvos.length ? xs : b.width}`;
      ramos = alvos.map(a => `M${xs} ${cy}L${a.x - 34} ${a.y}H${a.x}`);
    } else {
      const tx = Math.round(parseFloat(getComputedStyle(i).getPropertyValue('--tx')) || 26) + .5;
      tronco = `M${tx} 0V${i.offsetHeight}`;
      ramos = alvos.map(a => `M${tx} ${a.y - 15}L${tx + 15} ${a.y}H${a.x}`);
    }
    fio.innerHTML = `<path class="t" pathLength="1" d="${tronco}"/>` + ramos.map((p, n) => `<path class="ramo${alvos[n].on ? ' on' : ''}" pathLength="1" d="${p}"/>`).join('');
  }
  addEventListener('resize', () => { if (aberto && est) desenha(est); });

  function escolhe(s, k, b, i) {
    $$('.op', s).forEach(x => x.classList.toggle('is-on', x === b));
    $$('.ramo', s).forEach((f, n) => f.classList.toggle('on', n === i));
    if (!G) return responde(k, b.dataset.v);
    movendo = true;
    const pr = palco.getBoundingClientRect(), br = b.getBoundingClientRect(), y = br.top + br.height / 2;
    G.to($$('.op', s).filter(x => x !== b), { opacity: 0, duration: .25 });
    G.to($$('.ramo', s).filter((_, n) => n !== i), { opacity: 0, duration: .25 });
    if (largo()) {
      const ib = $('.est__in', s).getBoundingClientRect(), tr = $('span', b).getBoundingClientRect();
      const p = d.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('class', 'saida'); p.setAttribute('pathLength', '1');
      p.setAttribute('d', `M${tr.right - ib.left + 20} ${y - ib.top}H${ib.width}`);
      $('.est__fio', s).append(p);
      G.fromTo(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .4, ease: 'power2.in' });
    }
    G.delayedCall(.3, () => { movendo = false; responde(k, b.dataset.v, y - pr.top); });
  }
  function responde(k, v, yE) {
    if (k === 'area' && r.area !== v) delete r.situacao;
    r[k] = v;
    if (k === 'situacao' && v === 'audiencia' && !r.prazo) r.prazo = 'aud';
    const prox = PASSOS.find(p => !r[p.k]);
    vai(prox ? prox.k : 'fim', 1, yE);
  }

  /* ---------- a câmera segue a linha ---------- */
  function vai(k, dir, yE) {
    const velha = est, nova = monta(k);
    atual = k; est = nova; palco.append(nova);
    pintaTrilha(); desenha(nova);
    if (velha) velha.inert = true;
    const foca = () => {
      if (!aberto || est !== nova) return;
      const a = $('.est__in1 input', nova) || $('h2', nova);
      a.focus({ preventScroll: true });
    };
    if (!G) { if (velha) velha.remove(); foca(); return; }
    const ramos = $$('.ramo', nova), tr = $('.t', nova);
    const textos = [$('.est__q h2', nova), $('.est__n', nova)].filter(Boolean);
    const resto = $$('.alvo,.est__in1,.est__in2,.est__f>*,.est__bts>*', nova);
    G.set(ramos, { strokeDashoffset: 1 }); G.set(resto, { opacity: 0 });
    const tl = G.timeline({ onComplete: () => { G.set(resto, { clearProps: 'opacity,transform' }); } });
    anim = tl;
    let t = 0;
    if (!velha) {
      t = .5;
      tl.fromTo(tr, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .9, ease: 'power3.inOut' }, t)
        .fromTo(textos, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .6, stagger: .08, ease: 'power3.out', clearProps: 'transform' }, t + .2);
      t += .5;
    } else {
      const W = palco.clientWidth, H = palco.clientHeight, pan = { duration: .85, ease: 'power3.inOut' };
      if (largo()) {
        const dy = yE != null && dir > 0 ? yE - eixo(nova) : 0;
        tl.fromTo(nova, { x: dir * W, y: dy }, { x: 0, y: 0, clearProps: 'transform', ...pan }, 0)
          .to(velha, { x: -dir * W, y: -dy, ...pan, onComplete: () => velha.remove() }, 0);
      } else {
        tl.fromTo(nova, { y: dir * H }, { y: 0, clearProps: 'transform', ...pan }, 0)
          .to(velha, { y: -dir * H, ...pan, onComplete: () => velha.remove() }, 0);
      }
      t = .55;
    }
    tl.to(ramos, { strokeDashoffset: 0, duration: .5, stagger: .035, ease: 'power2.inOut' }, t)
      .fromTo(resto, { opacity: 0, x: largo() ? -10 : 0 }, { opacity: 1, x: 0, duration: .4, stagger: .035, ease: 'power3.out' }, t + .2)
      .call(foca, null, t + .35);
  }

  const prioridade = () => {
    const s = opt('situacao'), p = opt('prazo');
    if (s && s.urg) return 'urgente';
    return p && p.p === 2 ? 'alta' : 'normal';
  };
  function envia() {
    const pr = prioridade(), a = opt('area'), linhas = [];
    if (pr === 'urgente') linhas.push('*URGENTE*');
    linhas.push('Olá! ' + mensagem());
    if (resumo.trim()) linhas.push('', '*Resumo:* ' + resumo.trim());
    if (socio) linhas.push('', '*Gostaria de falar com:* ' + socio);
    linhas.push('', `_Contato pelo site · ${a.r || a.t} · prioridade ${pr}_`);
    link = `https://wa.me/${PRPP_WHATSAPP}?text=${encodeURIComponent(linhas.join('\n'))}`;
    if (PRPP_LEAD_ENDPOINT) {
      const dados = { origem: 'site', ...r, areaTexto: a.t, situacaoTexto: dito('situacao'), prazoTexto: dito('prazo'), formaTexto: dito('forma'), socio, resumo: resumo.trim(), prioridade: pr, consentimento: true, data: new Date().toISOString() };
      try { fetch(PRPP_LEAD_ENDPOINT, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(dados) }); } catch (_) {}
    }
    window.open(link, '_blank', 'noopener');
    vai('ok', 1);
  }

  /* ---------- abrir e fechar ---------- */
  function abre(preset) {
    foco = d.activeElement; aberto = true; movendo = false;
    if (atual === 'ok') { r = {}; resumo = ''; }
    socio = '';
    if (preset) {
      if (preset.area) { if (r.area !== preset.area) delete r.situacao; r.area = preset.area; }
      if (preset.situacao) r.situacao = preset.situacao;
      if (preset.socio) socio = preset.socio;
    }
    const prox = PASSOS.find(p => !r[p.k]);
    if (G) G.killTweensOf(['.cam__pano', '.cam__topo', '.cam__trilha', '.cam__palco']);
    cx.hidden = false; palco.innerHTML = ''; est = null;
    d.body.style.overflow = 'hidden';
    if (window.__lenis) window.__lenis.stop();
    if (G) {
      G.set(['.cam__topo', '.cam__trilha', '.cam__palco'], { clearProps: 'all' });
      G.fromTo('.cam__pano', { clipPath: 'polygon(0% 100%, 0% 100%, 0% 100%)' }, { clipPath: 'polygon(0% -110%, 210% 100%, 0% 100%)', duration: .75, ease: 'power3.inOut', clearProps: 'clipPath' });
      G.fromTo(['.cam__topo', '.cam__trilha'], { opacity: 0 }, { opacity: 1, duration: .5, delay: .45 });
    }
    vai(prox ? prox.k : 'fim', 1);
  }
  function fecha() {
    if (!aberto) return; aberto = false;
    const fim = () => { if (aberto) return; cx.hidden = true; palco.innerHTML = ''; est = null; d.body.style.overflow = ''; if (window.__lenis) window.__lenis.start(); if (foco && foco.focus) foco.focus({ preventScroll: true }); };
    if (!G) return fim();
    G.to(['.cam__topo', '.cam__trilha', '.cam__palco'], { opacity: 0, duration: .22 });
    G.to('.cam__pano', { clipPath: 'polygon(210% -110%, 210% 100%, 210% -110%)', startAt: { clipPath: 'polygon(0% -110%, 210% 100%, 0% 100%)' }, duration: .55, ease: 'power2.inOut', delay: .1, onComplete: () => { fim(); G.set(['.cam__topo', '.cam__trilha', '.cam__palco', '.cam__pano'], { clearProps: 'all' }); } });
  }
  d.addEventListener('click', e => {
    const b = e.target.closest('[data-contato]');
    if (b) {
      e.preventDefault();
      const gv = d.getElementById('gaveta'), bg = d.querySelector('.burger');
      if (gv && gv.classList.contains('is-on') && bg) bg.click();
      let p = null; try { p = b.dataset.preset ? JSON.parse(b.dataset.preset) : null; } catch (_) {}
      abre(p); return;
    }
    if (e.target.closest('[data-fechar]')) { fecha(); return; }
    const t = e.target.closest('[data-ir]');
    if (t && cx.contains(t) && !movendo && t.dataset.ir !== atual) { conclui(); vai(t.dataset.ir, indice(t.dataset.ir) < indice(atual) ? -1 : 1); }
  });
  d.addEventListener('keydown', e => {
    if (!aberto) return;
    if (e.key === 'Escape') { fecha(); return; }
    if (e.key === 'Tab') {
      const f = $$('button,a[href],input').filter(x => x.offsetParent !== null && !x.closest('[inert]'));
      if (!f.length) return;
      const i = f.indexOf(d.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
})();
