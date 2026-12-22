// TP2 Computacao Grafica, PUC Minas
// Rasterizador 2D com antialiasing: nucleo dos algoritmos
// Nao usa biblioteca grafica: cada pixel e calculado num buffer proprio,
// que guarda a cobertura do pixel (0 branco, 1 preto)
// Funciona no navegador e no Node
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Raster = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var agora = (typeof performance !== 'undefined' && performance.now)
    ? function () { return performance.now(); }
    : function () { return Date.now(); };

  // 1. Buffer de imagem
  // Cada posicao guarda a cobertura do pixel, de 0 a 1
  // Ao sobrepor primitivas a cobertura soma sem passar de 1
  function Buffer(w, h) {
    this.w = w;
    this.h = h;
    this.cov = new Float32Array(w * h);
  }
  Buffer.prototype.plot = function (x, y, a) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || !(a > 0)) return;
    var i = y * this.w + x;
    var c = this.cov[i];
    this.cov[i] = c + (a > 1 ? 1 : a) * (1 - c);
  };

  // 2. Leitura da cena
  // Uma primitiva por linha, em coordenadas do mundo com y para cima
  // Comandos: janela, linha, circulo e poligono, com esp e preenchido opcionais
  function semAcento(s) {
    return s.normalize ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s;
  }

  function parseScene(texto) {
    var cena = { janela: { xmin: 0, ymin: 0, xmax: 100, ymax: 100 }, prims: [], erros: [] };
    var linhas = String(texto).split(/\r?\n/);
    for (var n = 0; n < linhas.length; n++) {
      var l = linhas[n].replace(/(#|\/\/).*$/, '').trim();
      if (!l) continue;
      var tk = l.split(/[\s,;()]+/).filter(Boolean);
      var cmd = semAcento(tk[0].toLowerCase());
      var esp = 1, preench = false, nums = [], erro = null;
      for (var t = 1; t < tk.length; t++) {
        var s = semAcento(tk[t].toLowerCase());
        if (s === 'preenchido' || s === 'fill') { preench = true; continue; }
        var m = s.match(/^esp(?:essura)?=(.+)$/);
        if (m) {
          esp = parseFloat(m[1]);
          if (!(esp > 0)) erro = 'espessura inválida';
          continue;
        }
        var v = Number(s);
        if (!isFinite(v)) { erro = 'valor inválido "' + tk[t] + '"'; break; }
        nums.push(v);
      }
      var lin = 'Linha ' + (n + 1) + ': ';
      if (erro) { cena.erros.push(lin + erro); continue; }
      switch (cmd) {
        case 'janela': case 'window':
          if (nums.length !== 4 || nums[2] <= nums[0] || nums[3] <= nums[1]) {
            cena.erros.push(lin + 'janela precisa de xmin ymin xmax ymax (xmax>xmin, ymax>ymin)');
          } else {
            cena.janela = { xmin: nums[0], ymin: nums[1], xmax: nums[2], ymax: nums[3] };
          }
          break;
        case 'linha': case 'reta': case 'line':
          if (nums.length !== 4) { cena.erros.push(lin + 'linha precisa de 4 números'); break; }
          cena.prims.push({ tipo: 'linha', x1: nums[0], y1: nums[1], x2: nums[2], y2: nums[3], esp: esp });
          break;
        case 'circulo': case 'circunferencia': case 'circle':
          if (nums.length !== 3 || nums[2] <= 0) { cena.erros.push(lin + 'circulo precisa de cx cy r (r>0)'); break; }
          cena.prims.push({ tipo: 'circulo', cx: nums[0], cy: nums[1], r: nums[2], esp: esp, preenchido: preench });
          break;
        case 'poligono': case 'polygon':
          if (nums.length < 6 || nums.length % 2) { cena.erros.push(lin + 'poligono precisa de pelo menos 3 pares x y'); break; }
          var pts = [];
          for (var i = 0; i < nums.length; i += 2) pts.push({ x: nums[i], y: nums[i + 1] });
          cena.prims.push({ tipo: 'poligono', pts: pts, esp: esp, preenchido: preench });
          break;
        default:
          cena.erros.push(lin + 'comando desconhecido "' + tk[0] + '"');
      }
    }
    return cena;
  }

  // 3. Transformacao janela para viewport
  // Converte do mundo (y para cima) para pixels (y para baixo)
  // Usa a mesma escala nos dois eixos e centraliza a janela
  function mundoParaDispositivo(cena, W, H) {
    var j = cena.janela;
    var s = Math.min(W / (j.xmax - j.xmin), H / (j.ymax - j.ymin));
    var ox = (W - (j.xmax - j.xmin) * s) / 2;
    var oy = (H - (j.ymax - j.ymin) * s) / 2;
    function X(x) { return ox + (x - j.xmin) * s; }
    function Y(y) { return oy + (j.ymax - y) * s; }
    return cena.prims.map(function (p) {
      if (p.tipo === 'linha') return { tipo: 'linha', x1: X(p.x1), y1: Y(p.y1), x2: X(p.x2), y2: Y(p.y2), esp: p.esp };
      if (p.tipo === 'circulo') return { tipo: 'circulo', cx: X(p.cx), cy: Y(p.cy), r: p.r * s, esp: p.esp, preenchido: p.preenchido };
      return {
        tipo: 'poligono', esp: p.esp, preenchido: p.preenchido,
        pts: p.pts.map(function (q) { return { x: X(q.x), y: Y(q.y) }; })
      };
    });
  }

  // Multiplica a cena e a espessura por k para a superamostragem
  function escalar(prims, k) {
    return prims.map(function (p) {
      if (p.tipo === 'linha') return { tipo: 'linha', x1: p.x1 * k, y1: p.y1 * k, x2: p.x2 * k, y2: p.y2 * k, esp: p.esp * k };
      if (p.tipo === 'circulo') return { tipo: 'circulo', cx: p.cx * k, cy: p.cy * k, r: p.r * k, esp: p.esp * k, preenchido: p.preenchido };
      return {
        tipo: 'poligono', esp: p.esp * k, preenchido: p.preenchido,
        pts: p.pts.map(function (q) { return { x: q.x * k, y: q.y * k }; })
      };
    });
  }

  // 4. Rasterizacao sem antialiasing: cada pixel aceso ou apagado

  // Pincel do traco: 1 pixel ou um disco do tamanho da espessura
  function pincel(esp) {
    if (esp <= 1.5) return [[0, 0]];
    var r = esp / 2, R = Math.ceil(r), out = [];
    for (var dy = -R; dy <= R; dy++)
      for (var dx = -R; dx <= R; dx++)
        if (dx * dx + dy * dy <= r * r) out.push([dx, dy]);
    return out;
  }
  function carimbar(buf, x, y, p) {
    for (var i = 0; i < p.length; i++) buf.plot(x + p[i][0], y + p[i][1], 1);
  }

  // Reta por Bresenham, para todos os octantes
  // err guarda o erro entre a reta ideal e o pixel escolhido, so com inteiros
  function bresenham(x0, y0, x1, y1, visita) {
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    var sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    var err = dx + dy;
    for (;;) {
      visita(x0, y0);
      if (x0 === x1 && y0 === y1) break;
      var e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }   // passo em x
      if (e2 <= dx) { err += dx; y0 += sy; }   // passo em y
    }
  }

  // Circunferencia pelo ponto medio
  // Calcula um octante e espelha para os outros sete
  // d e a funcao de decisao no ponto medio
  function circuloPontoMedio(xc, yc, r, visita) {
    var x = 0, y = r, d = 1 - r;
    while (x <= y) {
      visita(xc + x, yc + y); visita(xc - x, yc + y);
      visita(xc + x, yc - y); visita(xc - x, yc - y);
      visita(xc + y, yc + x); visita(xc - y, yc + x);
      visita(xc + y, yc - x); visita(xc - y, yc - x);
      if (d < 0) d += 2 * x + 3;          // ponto medio dentro, vai para E
      else { d += 2 * (x - y) + 5; y--; } // ponto medio fora, vai para SE
      x++;
    }
  }

  // Preenchimento de poligono por varredura com tabela de arestas e arestas ativas
  // Testa o centro de cada linha de pixels e preenche entre pares de intersecoes (regra par impar)
  function preencherPoligono(buf, pts) {
    var n = pts.length, ET = {}, jmin = Infinity, jmax = -Infinity;
    for (var i = 0; i < n; i++) {
      var a = pts[i], b = pts[(i + 1) % n];
      if (a.y === b.y) continue;                 // arestas horizontais nao entram
      var cima = a.y < b.y ? a : b, baixo = a.y < b.y ? b : a;
      var j0 = Math.ceil(cima.y - 0.5);          // primeira linha dentro da aresta
      var j1 = Math.ceil(baixo.y - 0.5) - 1;     // ultima linha dentro da aresta
      if (j1 < j0) continue;
      var inv = (baixo.x - cima.x) / (baixo.y - cima.y);  // inverso da inclinacao
      var x = cima.x + (j0 + 0.5 - cima.y) * inv;
      if (j0 < 0) { x += (0 - j0) * inv; j0 = 0; }        // recorte no topo da imagem
      if (j0 > j1) continue;
      (ET[j0] = ET[j0] || []).push({ x: x, inv: inv, j1: j1 });
      if (j0 < jmin) jmin = j0;
      if (j1 > jmax) jmax = j1;
    }
    jmax = Math.min(jmax, buf.h - 1);
    var AET = [];
    for (var j = jmin; j <= jmax; j++) {
      if (ET[j]) AET = AET.concat(ET[j]);                     // entram as novas arestas
      AET = AET.filter(function (e) { return e.j1 >= j; });   // saem as arestas encerradas
      AET.sort(function (p, q) { return p.x - q.x; });
      for (var k = 0; k + 1 < AET.length; k += 2) {
        var i0 = Math.max(0, Math.ceil(AET[k].x - 0.5));
        var i1 = Math.min(buf.w - 1, Math.ceil(AET[k + 1].x - 0.5) - 1);
        for (var px = i0; px <= i1; px++) buf.plot(px, j, 1);
      }
      for (var e = 0; e < AET.length; e++) AET[e].x += AET[e].inv; // usa a coerencia entre linhas
    }
  }

  // Disco preenchido por varredura
  function preencherCirculo(buf, cx, cy, r) {
    var j0 = Math.max(0, Math.ceil(cy - r - 0.5)), j1 = Math.min(buf.h - 1, Math.floor(cy + r - 0.5));
    for (var j = j0; j <= j1; j++) {
      var dy = j + 0.5 - cy, m = r * r - dy * dy;
      if (m < 0) continue;
      var h = Math.sqrt(m);
      var i0 = Math.max(0, Math.ceil(cx - h - 0.5)), i1 = Math.min(buf.w - 1, Math.floor(cx + h - 0.5));
      for (var i = i0; i <= i1; i++) buf.plot(i, j, 1);
    }
  }

  // Desenha a cena inteira sem antialiasing
  function renderSemAA(prims, W, H) {
    var buf = new Buffer(W, H);
    prims.forEach(function (p) {
      var pc = pincel(p.esp);
      var desenha = function (x, y) { carimbar(buf, x, y, pc); };
      if (p.tipo === 'linha') {
        bresenham(Math.floor(p.x1), Math.floor(p.y1), Math.floor(p.x2), Math.floor(p.y2), desenha);
      } else if (p.tipo === 'circulo') {
        if (p.preenchido) preencherCirculo(buf, p.cx, p.cy, p.r);
        else circuloPontoMedio(Math.floor(p.cx), Math.floor(p.cy), Math.round(p.r), desenha);
      } else {
        if (p.preenchido) preencherPoligono(buf, p.pts);
        else for (var i = 0; i < p.pts.length; i++) {
          var a = p.pts[i], b = p.pts[(i + 1) % p.pts.length];
          bresenham(Math.floor(a.x), Math.floor(a.y), Math.floor(b.x), Math.floor(b.y), desenha);
        }
      }
    });
    return buf;
  }

  // 5. Antialiasing 1: superamostragem
  // Rasteriza a cena k vezes maior e reduz pela media das amostras
  // Filtro caixa: media simples. Filtro tenda: media ponderada com os vizinhos
  function pesosReducao(nOut, nIn, k, filtro) {
    var taps = [];
    for (var i = 0; i < nOut; i++) {
      var lista = [], soma = 0;
      if (filtro === 'tenda') {
        var c = (i + 0.5) * k;
        for (var x = Math.floor(c - k); x <= Math.ceil(c + k); x++) {
          if (x < 0 || x >= nIn) continue;
          var wgt = 1 - Math.abs(x + 0.5 - c) / k;
          if (wgt > 0) { lista.push([x, wgt]); soma += wgt; }
        }
      } else {
        for (var x2 = i * k; x2 < i * k + k; x2++) { lista.push([x2, 1]); soma += 1; }
      }
      for (var t = 0; t < lista.length; t++) lista[t][1] /= soma;  // normaliza os pesos
      taps.push(lista);
    }
    return taps;
  }

  function reduzir(hi, W, H, k, filtro) {
    var tx = pesosReducao(W, hi.w, k, filtro), ty = pesosReducao(H, hi.h, k, filtro);
    var tmp = new Float32Array(W * hi.h);
    for (var y = 0; y < hi.h; y++)                 // passada horizontal
      for (var i = 0; i < W; i++) {
        var s = 0, l = tx[i];
        for (var t = 0; t < l.length; t++) s += hi.cov[y * hi.w + l[t][0]] * l[t][1];
        tmp[y * W + i] = s;
      }
    var out = new Buffer(W, H);
    for (var j = 0; j < H; j++)                    // passada vertical
      for (var i2 = 0; i2 < W; i2++) {
        var s2 = 0, l2 = ty[j];
        for (var t2 = 0; t2 < l2.length; t2++) s2 += tmp[l2[t2][0] * W + i2] * l2[t2][1];
        out.cov[j * W + i2] = s2;
      }
    return out;
  }

  function renderSSAA(prims, W, H, k, filtro) {
    var hi = renderSemAA(escalar(prims, k), W * k, H * k);
    return reduzir(hi, W, H, k, filtro);
  }

  // 6. Antialiasing 2: amostragem por area
  // Calcula quanto do pixel a primitiva cobre, pela distancia ate o traco
  // Filtro caixa: o pixel todo tem o mesmo peso
  // Filtro conico: o centro do pixel pesa mais e a espessura fica igual em qualquer inclinacao
  function criarFiltro(tipo, raio) {
    if (tipo !== 'cone') {
      return {
        suporte: 0.5,
        F: function (t) { return t <= -0.5 ? 0 : t >= 0.5 ? 1 : t + 0.5; }
      };
    }
    var R = raio || 1, N = 1024, cdf = new Float64Array(N + 1), passos = 64;
    // Perfil do cone integrado em y
    function g(x) {
      var h = Math.sqrt(Math.max(0, R * R - x * x));
      if (h === 0) return 0;
      var s = 0, dy = 2 * h / passos;
      for (var i = 0; i < passos; i++) {
        var y = -h + (i + 0.5) * dy;
        s += 1 - Math.sqrt(x * x + y * y) / R;
      }
      return s * dy;
    }
    var dx = 2 * R / N, acc = 0;
    cdf[0] = 0;
    for (var i = 0; i < N; i++) { acc += g(-R + (i + 0.5) * dx) * dx; cdf[i + 1] = acc; }
    for (var j = 0; j <= N; j++) cdf[j] /= acc;              // normaliza a tabela
    return {
      suporte: R,
      F: function (t) {
        if (t <= -R) return 0;
        if (t >= R) return 1;
        var u = (t + R) / dx, i0 = Math.floor(u), f = u - i0;
        return cdf[i0] + (cdf[Math.min(N, i0 + 1)] - cdf[i0]) * f;  // interpolacao linear
      }
    };
  }

  function faixa(F, d, e) { return F(d + e / 2) - F(d - e / 2); }

  // Distancia do ponto ao segmento
  function distSeg(px, py, ax, ay, bx, by) {
    var vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    var L = vx * vx + vy * vy, t = L > 0 ? (wx * vx + wy * vy) / L : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    var qx = ax + t * vx - px, qy = ay + t * vy - py;
    return Math.sqrt(qx * qx + qy * qy);
  }
  // Teste par impar para saber se o ponto esta dentro
  function dentro(px, py, pts) {
    var c = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var a = pts[i], b = pts[j];
      if ((a.y > py) !== (b.y > py) && px < (b.x - a.x) * (py - a.y) / (b.y - a.y) + a.x) c = !c;
    }
    return c;
  }

  function renderArea(prims, W, H, tipoFiltro, raioCone) {
    var buf = new Buffer(W, H);
    var fil = criarFiltro(tipoFiltro, raioCone), F = fil.F, S = fil.suporte;
    var caixa = criarFiltro('caixa').F;

    prims.forEach(function (p) {
      var e = p.esp;
      // Ajusta o cone para o traco ter a mesma intensidade do filtro caixa
      var esc = faixa(caixa, 0, e) / faixa(F, 0, e);
      var mg = e / 2 + S + 1, x0, y0, x1, y1;

      if (p.tipo === 'linha') {
        x0 = Math.min(p.x1, p.x2) - mg; x1 = Math.max(p.x1, p.x2) + mg;
        y0 = Math.min(p.y1, p.y2) - mg; y1 = Math.max(p.y1, p.y2) + mg;
      } else if (p.tipo === 'circulo') {
        x0 = p.cx - p.r - mg; x1 = p.cx + p.r + mg; y0 = p.cy - p.r - mg; y1 = p.cy + p.r + mg;
      } else {
        x0 = y0 = Infinity; x1 = y1 = -Infinity;
        p.pts.forEach(function (q) {
          x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y);
        });
        x0 -= mg; x1 += mg; y0 -= mg; y1 += mg;
      }
      var i0 = Math.max(0, Math.floor(x0)), i1 = Math.min(W - 1, Math.ceil(x1));
      var j0 = Math.max(0, Math.floor(y0)), j1 = Math.min(H - 1, Math.ceil(y1));

      for (var j = j0; j <= j1; j++) {
        var py = j + 0.5;
        for (var i = i0; i <= i1; i++) {
          var px = i + 0.5, a = 0, d;
          if (p.tipo === 'linha') {
            d = distSeg(px, py, p.x1, p.y1, p.x2, p.y2);
            if (d - e / 2 < S) a = faixa(F, d, e) * esc;
          } else if (p.tipo === 'circulo') {
            var dc = Math.sqrt((px - p.cx) * (px - p.cx) + (py - p.cy) * (py - p.cy));
            if (p.preenchido) a = F(-(dc - p.r));
            else { d = Math.abs(dc - p.r); if (d - e / 2 < S) a = faixa(F, d, e) * esc; }
          } else {
            d = Infinity;
            for (var k = 0; k < p.pts.length; k++) {
              var A = p.pts[k], B = p.pts[(k + 1) % p.pts.length];
              var dk = distSeg(px, py, A.x, A.y, B.x, B.y);
              if (dk < d) d = dk;
            }
            if (p.preenchido) a = F(dentro(px, py, p.pts) ? d : -d);
            else if (d - e / 2 < S) a = faixa(F, d, e) * esc;
          }
          if (a > 0.0005) buf.plot(i, j, a);
        }
      }
    });
    return buf;
  }

  // 7. Funcao principal
  // Escolhe o metodo (sem, ssaa ou area) e mede o tempo
  function render(cena, op) {
    if (typeof cena === 'string') cena = parseScene(cena);
    var W = op.largura | 0, H = op.altura | 0;
    var prims = mundoParaDispositivo(cena, W, H);
    var t0 = agora(), buf, amostras;
    if (op.metodo === 'ssaa') {
      var k = Math.max(1, op.k | 0);
      buf = renderSSAA(prims, W, H, k, op.filtroSSAA || 'caixa');
      amostras = W * H * k * k;
    } else if (op.metodo === 'area') {
      buf = renderArea(prims, W, H, op.filtroArea || 'caixa', op.raioCone || 1);
      amostras = W * H;
    } else {
      buf = renderSemAA(prims, W, H);
      amostras = W * H;
    }
    return { buffer: buf, ms: agora() - t0, amostras: amostras, erros: cena.erros };
  }

  // Converte a cobertura para cinza: fundo branco e traco preto
  function paraRGBA(buf) {
    var out = new Uint8ClampedArray(buf.w * buf.h * 4);
    for (var i = 0; i < buf.cov.length; i++) {
      var g = Math.round(255 * (1 - buf.cov[i]));
      out[4 * i] = out[4 * i + 1] = out[4 * i + 2] = g;
      out[4 * i + 3] = 255;
    }
    return out;
  }

  return {
    Buffer: Buffer, parseScene: parseScene, mundoParaDispositivo: mundoParaDispositivo,
    bresenham: bresenham, circuloPontoMedio: circuloPontoMedio,
    renderSemAA: renderSemAA, renderSSAA: renderSSAA, renderArea: renderArea,
    criarFiltro: criarFiltro, render: render, paraRGBA: paraRGBA
  };
});
