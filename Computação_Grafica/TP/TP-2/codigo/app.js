// Interface da aplicacao
// O canvas so mostra o buffer calculado pelo rasterizador e exporta o PNG
// Nenhuma funcao de desenho do canvas e usada para gerar as imagens
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var txt = $('txtCena'), sel = $('selCena');
  var paineis = Array.prototype.map.call(document.querySelectorAll('.paineis figure'), function (fig) {
    return { fig: fig, metodo: fig.dataset.metodo, canvas: fig.querySelector('canvas'),
             info: fig.querySelector('.info'), limpo: document.createElement('canvas') };
  });
  var lupas = [$('lupa0'), $('lupa1'), $('lupa2')];
  var ferramenta = 'nenhuma', pendentes = [], ultimoMouse = null;

  // Cenas de exemplo
  Object.keys(CENAS).forEach(function (n) {
    var o = document.createElement('option'); o.textContent = n; sel.appendChild(o);
  });
  sel.addEventListener('change', function () { txt.value = CENAS[sel.value]; pendentes = []; renderizar(); });
  txt.value = CENAS[sel.value];

  function parametros() {
    return {
      largura: clamp(+$('inpW').value, 16, 4096), altura: clamp(+$('inpH').value, 16, 4096),
      k: clamp(+$('inpK').value, 1, 16), filtroSSAA: $('selFiltroSSAA').value,
      filtroArea: $('selFiltroArea').value, raioCone: clamp(+$('inpRaio').value, 0.5, 3)
    };
  }
  function clamp(v, a, b) { v = isFinite(v) ? v : a; return Math.min(b, Math.max(a, v)); }

  // Renderizacao dos tres paineis
  function renderizar() {
    var op = parametros(), cena = Raster.parseScene(txt.value);
    $('erros').textContent = cena.erros.join('\n');
    paineis.forEach(function (p) {
      var r = Raster.render(cena, Object.assign({}, op, { metodo: p.metodo }));
      var c = p.limpo; c.width = op.largura; c.height = op.altura;
      var ctx = c.getContext('2d');
      ctx.putImageData(new ImageData(Raster.paraRGBA(r.buffer), op.largura, op.altura), 0, 0);
      var desc = p.metodo === 'ssaa' ? 'k=' + op.k + ' (' + op.k * op.k + ' amostras/px), ' + op.filtroSSAA
               : p.metodo === 'area' ? 'filtro ' + (op.filtroArea === 'cone' ? 'cônico r=' + op.raioCone : 'caixa')
               : '1 amostra/px';
      p.info.textContent = r.ms.toFixed(1) + ' ms · ' + desc;
    });
    desenharTela();
  }

  // Copia a imagem para a tela e marca os pontos clicados (nao entram no PNG)
  function desenharTela() {
    paineis.forEach(function (p) {
      p.canvas.width = p.limpo.width; p.canvas.height = p.limpo.height;
      var ctx = p.canvas.getContext('2d');
      ctx.drawImage(p.limpo, 0, 0);
      ctx.fillStyle = '#e5342a';
      var s = Math.max(2, Math.round(p.limpo.width / 160));
      pendentes.forEach(function (q) { ctx.fillRect(Math.round(q.px) - s, Math.round(q.py) - s, 2 * s + 1, 2 * s + 1); });
    });
    ajustarNitidez();
    atualizarLupa();
  }

  // Ampliado mostra os pixels reais, reduzido deixa o navegador suavizar so a tela
  // O PNG exportado e a lupa sempre usam os pixels reais
  function ajustarNitidez() {
    paineis.forEach(function (p) {
      p.canvas.style.imageRendering = p.canvas.clientWidth >= p.canvas.width ? 'pixelated' : 'auto';
    });
  }
  window.addEventListener('resize', ajustarNitidez);

  var tempo = null;
  function agendar() { clearTimeout(tempo); tempo = setTimeout(renderizar, 250); }
  ['inpW', 'inpH', 'inpK', 'selFiltroSSAA', 'selFiltroArea', 'inpRaio'].forEach(function (id) {
    $(id).addEventListener('input', agendar);
  });
  txt.addEventListener('input', agendar);
  $('btnRender').addEventListener('click', renderizar);
  $('inpZoom').addEventListener('input', atualizarLupa);

  // Exportar PNG
  paineis.forEach(function (p) {
    p.fig.querySelector('.baixar').addEventListener('click', function () {
      var op = parametros();
      var nome = 'render_' + p.metodo + (p.metodo === 'ssaa' ? '_k' + op.k + '_' + op.filtroSSAA : '')
               + (p.metodo === 'area' ? '_' + op.filtroArea : '') + '_' + op.largura + 'x' + op.altura + '.png';
      p.limpo.toBlob(function (blob) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = nome; a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      }, 'image/png');
    });
  });

  // Lupa
  function pixelDoEvento(ev, canvas) {
    var r = canvas.getBoundingClientRect();
    return { px: (ev.clientX - r.left) / r.width * canvas.width, py: (ev.clientY - r.top) / r.height * canvas.height };
  }
  function atualizarLupa() {
    if (!ultimoMouse) return;
    var z = clamp(+$('inpZoom').value, 2, 24), lado = Math.round(240 / z);
    var x0 = Math.round(ultimoMouse.px - lado / 2), y0 = Math.round(ultimoMouse.py - lado / 2);
    lupas.forEach(function (lc, i) {
      var ctx = lc.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#ddd'; ctx.fillRect(0, 0, 240, 240);
      ctx.drawImage(paineis[i].limpo, x0, y0, lado, lado, 0, 0, lado * z, lado * z);
    });
  }

  // Desenho com o mouse
  // Converte o pixel clicado para coordenadas do mundo (inversa da janela para viewport)
  function paraMundo(px, py) {
    var cena = Raster.parseScene(txt.value), j = cena.janela, op = parametros();
    var s = Math.min(op.largura / (j.xmax - j.xmin), op.altura / (j.ymax - j.ymin));
    var ox = (op.largura - (j.xmax - j.xmin) * s) / 2, oy = (op.altura - (j.ymax - j.ymin) * s) / 2;
    return { x: j.xmin + (px - ox) / s, y: j.ymax - (py - oy) / s, s: s };
  }
  function f1(v) { return Math.round(v * 10) / 10; }
  function espTxt() { var e = +$('inpEsp').value; return e && e !== 1 ? ' esp=' + e : ''; }
  function adicionar(linha) {
    if (txt.value && !/\n$/.test(txt.value)) txt.value += '\n';
    txt.value += linha + '\n';
    pendentes = []; renderizar();
  }
  var DICAS = {
    nenhuma: 'Escolha uma ferramenta e clique em qualquer imagem.',
    linha: 'Reta: clique no ponto inicial e depois no final.',
    circulo: 'Circunferência: clique no centro e depois num ponto do contorno.',
    circuloP: 'Disco: clique no centro e depois num ponto da borda.',
    poligono: 'Polígono: clique nos vértices; para fechar clique perto do 1º vértice ou aperte Enter.',
    poligonoP: 'Polígono preenchido: clique nos vértices; para fechar clique perto do 1º vértice ou aperte Enter.'
  };
  document.querySelectorAll('#ferramentas button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('#ferramentas button').forEach(function (o) { o.classList.remove('ativo'); });
      b.classList.add('ativo'); ferramenta = b.dataset.f; pendentes = []; $('dica').textContent = DICAS[ferramenta];
      desenharTela();
    });
  });

  function fecharPoligono() {
    if (pendentes.length < 3) return;
    var nums = pendentes.map(function (q) { return f1(q.x) + ' ' + f1(q.y); }).join(' ');
    adicionar('poligono ' + nums + espTxt() + (ferramenta === 'poligonoP' ? ' preenchido' : ''));
  }

  paineis.forEach(function (p) {
    p.canvas.addEventListener('mousemove', function (ev) { ultimoMouse = pixelDoEvento(ev, p.canvas); atualizarLupa(); });
    p.canvas.addEventListener('click', function (ev) {
      if (ferramenta === 'nenhuma') return;
      var d = pixelDoEvento(ev, p.canvas), w = paraMundo(d.px, d.py);
      var pt = { px: d.px, py: d.py, x: w.x, y: w.y };
      if (ferramenta === 'linha') {
        pendentes.push(pt);
        if (pendentes.length === 2) {
          var a = pendentes[0];
          return adicionar('linha ' + f1(a.x) + ' ' + f1(a.y) + ' ' + f1(pt.x) + ' ' + f1(pt.y) + espTxt());
        }
      } else if (ferramenta === 'circulo' || ferramenta === 'circuloP') {
        pendentes.push(pt);
        if (pendentes.length === 2) {
          var c = pendentes[0], r = Math.hypot(pt.x - c.x, pt.y - c.y);
          if (r <= 0) { pendentes = []; return desenharTela(); }
          return adicionar('circulo ' + f1(c.x) + ' ' + f1(c.y) + ' ' + f1(r) + espTxt() + (ferramenta === 'circuloP' ? ' preenchido' : ''));
        }
      } else {
        if (pendentes.length >= 3 && Math.hypot(d.px - pendentes[0].px, d.py - pendentes[0].py) < 8 * p.canvas.width / p.canvas.clientWidth) {
          return fecharPoligono();
        }
        pendentes.push(pt);
      }
      desenharTela();
    });
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.target === txt) return;
    if (ev.key === 'Enter' && /^poligono/.test(ferramenta)) fecharPoligono();
    if (ev.key === 'Escape') { pendentes = []; desenharTela(); }
  });

  $('btnDesfazer').addEventListener('click', function () {
    var linhas = txt.value.replace(/\n+$/, '').split('\n');
    for (var i = linhas.length - 1; i >= 0; i--) {
      if (/^\s*(linha|reta|circulo|círculo|circunferencia|poligono|polígono)\b/i.test(linhas[i])) { linhas.splice(i, 1); break; }
    }
    txt.value = linhas.join('\n') + '\n';
    renderizar();
  });

  renderizar();
})();
