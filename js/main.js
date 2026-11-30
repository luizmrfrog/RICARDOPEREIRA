
(function () {
  var fallbacks = ['brand-fallback', 'foto-fallback', 'mockup-fallback', 'thumb-fallback', 'prof-photo-fallback', 'face'];

  function ehFallback(el) {
    return el && fallbacks.some(function (c) { return el.classList.contains(c); });
  }

  function acionar(img) {
    var next = img.nextElementSibling;
    if (!ehFallback(next)) return;
    img.style.display = 'none';
    next.style.display = next.classList.contains('face') ? 'block' : 'flex';
  }

  document.querySelectorAll('img').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) acionar(img);
    else img.addEventListener('error', function () { acionar(img); });
  });

  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    var label = toggle.querySelector('.sr-only');
    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (label) label.textContent = open ? 'Fechar menu' : 'Abrir menu';
    }
    toggle.addEventListener('click', function () {
      setOpen(!nav.classList.contains('is-open'));
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (toggle.contains(e.target) || nav.contains(e.target)) return;
      setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) setOpen(false);
    });
  }
})();

  // Header: sombra/fundo mais sólido ao rolar
  var header = document.querySelector('header');
  function atualizarHeader(){
    if (window.scrollY > 12) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  atualizarHeader();
  window.addEventListener('scroll', atualizarHeader, { passive: true });

  // Vídeos: tocam embutidos na própria página (troca a thumbnail pelo player do YouTube ao clicar/Enter)
  function tocarVideoNaPagina(el){
    if (el.classList.contains('is-playing')) return;
    var id = el.getAttribute('data-yt');
    if (!id) return;
    el.classList.add('is-playing');
    el.removeAttribute('role');
    el.removeAttribute('tabindex');
    var iframe = document.createElement('iframe');
    iframe.className = 'yt-iframe';
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
    iframe.title = 'Vídeo';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    el.innerHTML = '';
    el.appendChild(iframe);
  }
  document.querySelectorAll('[data-yt]').forEach(function(el){
    el.addEventListener('click', function(){ tocarVideoNaPagina(el); });
    el.addEventListener('keydown', function(e){
      if (e.key === 'Enter' || e.key === ' '){
        e.preventDefault();
        tocarVideoNaPagina(el);
      }
    });
  });

  // 19/30 em 4 de novembro; sobe 1 vaga por dia até 29/30 em 14 de novembro (horário de Brasília).
  function dataBrasil(data){
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(data);
  }
  function diasEntre(inicio, fim){
    var a = inicio.split('-').map(Number);
    var b = fim.split('-').map(Number);
    return Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 86400000);
  }
  function calcularVagas(agora){
    var total = 30;
    var inicio = 19;
    var fim = 29;
    var dias = diasEntre('2026-11-04', dataBrasil(agora));
    if (dias < 0) dias = 0;
    if (dias > fim - inicio) dias = fim - inicio;
    var preenchidas = inicio + dias;
    return { total: total, preenchidas: preenchidas, restantes: total - preenchidas };
  }

  // Scroll reveal progressivo (se o navegador não suportar, o conteúdo permanece visível)
  if ('IntersectionObserver' in window){
    var alvosReveal = document.querySelectorAll(
      'h2.art-title, .genre-card, .programa-item, .step-item, .mirror-card, .plan-card, .prof-card, ' +
      '.faq-item, .testi-card, .stat-box, .essay-card, .bonus-panel, .video-mock, .info-strip, ' +
      '.dates-box, .quote-banner, .vagas-panel, .final-cta-conteudo, .bonus-mockup, .ratifica-mockup, .antes-depois-item'
    );
    alvosReveal.forEach(function(el){ el.classList.add('reveal'); });

    var observador = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting){
          entry.target.classList.add('in-view');
          observador.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    alvosReveal.forEach(function(el){ observador.observe(el); });

    // Senha de matrícula: 19/30 em 4 de novembro e +1 vaga por dia até 29/30 em 14 de novembro.
    var vagas = calcularVagas(new Date());
    var numeroEl = document.getElementById('vagas-numero');
    var restantesEl = document.getElementById('vagas-restantes');
    var barraEl = document.getElementById('vagas-barra');
    var percentEl = document.getElementById('vagas-percent');
    var meterEl = document.getElementById('vagas-meter');
    if (numeroEl && restantesEl && barraEl && percentEl && meterEl){
      var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function aplicarVagas(animar){
        var pct = vagas.preenchidas / vagas.total * 100;
        var pctTexto = pct.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
        restantesEl.textContent = String(vagas.restantes);
        percentEl.textContent = pctTexto + '% das vagas preenchidas';
        meterEl.setAttribute('aria-valuenow', String(vagas.preenchidas));
        meterEl.setAttribute('aria-valuetext', vagas.preenchidas + ' de ' + vagas.total + ' vagas preenchidas, ' + pctTexto + ' por cento. Restam ' + vagas.restantes + '.');
        if (!animar){
          numeroEl.textContent = String(vagas.preenchidas);
          barraEl.style.width = pct + '%';
          return;
        }
        numeroEl.textContent = '0';
        var inicio = null;
        var duracao = 1100;
        function passo(timestamp){
          if (!inicio) inicio = timestamp;
          var progresso = Math.min((timestamp - inicio) / duracao, 1);
          numeroEl.textContent = String(Math.round(progresso * vagas.preenchidas));
          if (progresso < 1) window.requestAnimationFrame(passo);
          else numeroEl.textContent = String(vagas.preenchidas);
        }
        window.requestAnimationFrame(passo);
        window.requestAnimationFrame(function(){
          window.requestAnimationFrame(function(){ barraEl.style.width = pct + '%'; });
        });
      }
      var observadorSenha = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if (entry.isIntersecting){
            aplicarVagas(!reduzido);
            observadorSenha.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      observadorSenha.observe(meterEl);
    }

    // Contagem animada dos números da faixa de estatísticas
    document.querySelectorAll('.s-num').forEach(function(el){
      var texto = el.textContent.trim();
      var match = texto.match(/^(\d+)(.*)$/);
      if (!match) return;
      var alvoNum = parseInt(match[1], 10);
      var sufixo = match[2];
      el.textContent = '0' + sufixo;
      var obs = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if (entry.isIntersecting){
            var inicio = null, duracao = 1200;
            function passo(ts){
              if (!inicio) inicio = ts;
              var p = Math.min((ts - inicio) / duracao, 1);
              el.textContent = Math.floor(p * alvoNum) + sufixo;
              if (p < 1) window.requestAnimationFrame(passo);
              else el.textContent = alvoNum + sufixo;
            }
            window.requestAnimationFrame(passo);
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      obs.observe(el);
    });
  }
