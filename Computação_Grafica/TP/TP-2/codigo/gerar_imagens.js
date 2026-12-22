// Gera pela linha de comando as imagens, os tempos e o erro usados no documento tecnico
// Usa o mesmo nucleo da aplicacao (rasterizador.js) e precisa apenas do Node.js 14 ou maior
// Uso: node gerar_imagens.js pasta_saida (opcional)
// O codificador PNG tambem e nosso, so a compressao vem do zlib do Node
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const R = require('./rasterizador.js');
const CENAS = require('./cenas.js');

const SAIDA = path.resolve(process.argv[2] || path.join(__dirname, '..', 'imagens'));
fs.mkdirSync(SAIDA, { recursive: true });

// Codificador PNG em escala de cinza de 8 bits
const TAB = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = TAB[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function bloco(tipo, dados) {
  const len = Buffer.alloc(4); len.writeUInt32BE(dados.length);
  const td = Buffer.concat([Buffer.from(tipo, 'ascii'), dados]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function pngCinza(w, h, cinza) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 0; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const cru = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) {
    cru[y * (w + 1)] = 0; // sem filtro na linha
    for (let x = 0; x < w; x++) cru[y * (w + 1) + 1 + x] = cinza[y * w + x];
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    bloco('IHDR', ihdr), bloco('IDAT', zlib.deflateSync(cru)), bloco('IEND', Buffer.alloc(0))
  ]);
}
function paraCinza(buf) {
  const g = new Uint8Array(buf.w * buf.h);
  for (let i = 0; i < g.length; i++) g[i] = Math.round(255 * (1 - buf.cov[i]));
  return { w: buf.w, h: buf.h, g };
}
// Recorte ampliado para mostrar a borda pixel a pixel
function zoom(img, x0, y0, cw, ch, z) {
  const w = cw * z, h = ch * z, g = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) g[y * w + x] = img.g[(y0 + ((y / z) | 0)) * img.w + x0 + ((x / z) | 0)];
  return { w, h, g };
}
function salvar(nome, img) {
  fs.writeFileSync(path.join(SAIDA, nome), pngCinza(img.w, img.h, img.g));
}

// Mediana de varias execucoes para o tempo ficar estavel
function medir(texto, op, rep) {
  const ts = []; let r = R.render(texto, op); R.render(texto, op); // aquecimento antes de medir
  for (let i = 0; i < rep; i++) { r = R.render(texto, op); ts.push(r.ms); }
  ts.sort((a, b) => a - b);
  return { r, ms: ts[ts.length >> 1] };
}

const cena = CENAS['Cena completa'];
const W = 480, H = 300;
const metodos = [
  ['01_sem_antialiasing', { metodo: 'sem' }],
  ['02_ssaa_k4_caixa', { metodo: 'ssaa', k: 4, filtroSSAA: 'caixa' }],
  ['03_area_caixa', { metodo: 'area', filtroArea: 'caixa' }],
  ['04_area_cone', { metodo: 'area', filtroArea: 'cone', raioCone: 1 }],
  ['05_ssaa_k4_tenda', { metodo: 'ssaa', k: 4, filtroSSAA: 'tenda' }]
];
const linhasCSV = ['experimento;metodo;resolucao;parametro;amostras_por_pixel;tempo_ms'];

// 1. Mesma cena com todos os metodos e recortes ampliados
for (const [nome, op] of metodos) {
  const { r, ms } = medir(cena, Object.assign({ largura: W, altura: H }, op), 15);
  const img = paraCinza(r.buffer);
  salvar(`${nome}.png`, img);
  salvar(`${nome}_zoom_retas.png`, zoom(img, 60, 190, 60, 40, 8));
  salvar(`${nome}_zoom_circulo.png`, zoom(img, 330, 40, 60, 40, 8));
  linhasCSV.push(`metodos;${nome};${W}x${H};${op.k ? 'k=' + op.k : op.filtroArea || '-'};${r.amostras / (W * H)};${ms.toFixed(2)}`);
  console.log(nome.padEnd(22), ms.toFixed(1).padStart(8), 'ms');
}

// 2. Variacao do fator k da superamostragem
for (const k of [1, 2, 3, 4, 6, 8]) {
  const { r, ms } = medir(cena, { largura: W, altura: H, metodo: 'ssaa', k, filtroSSAA: 'caixa' }, 9);
  const img = paraCinza(r.buffer);
  salvar(`k/ssaa_k${k}_zoom.png`.replace('k/', 'fator_k_'), zoom(img, 60, 190, 60, 40, 8));
  linhasCSV.push(`fator_k;ssaa;${W}x${H};k=${k};${k * k};${ms.toFixed(2)}`);
  console.log(`ssaa k=${k}`.padEnd(22), ms.toFixed(1).padStart(8), 'ms');
}

// 3. Impacto da resolucao na mesma cena
for (const [w, h] of [[160, 100], [320, 200], [640, 400], [1280, 800]]) {
  for (const [nome, op] of [['sem', { metodo: 'sem' }], ['ssaa_k4', { metodo: 'ssaa', k: 4 }], ['area_cone', { metodo: 'area', filtroArea: 'cone' }]]) {
    const { r, ms } = medir(cena, Object.assign({ largura: w, altura: h }, op), 3);
    salvar(`resolucao_${w}x${h}_${nome}.png`, paraCinza(r.buffer));
    linhasCSV.push(`resolucao;${nome};${w}x${h};-;${r.amostras / (w * h)};${ms.toFixed(2)}`);
    console.log(`${w}x${h} ${nome}`.padEnd(22), ms.toFixed(1).padStart(8), 'ms');
  }
}

// 4. Erro em relacao a uma referencia quase ideal (superamostragem com k 16)
// Quanto menor o erro, mais perto da cena ideal
const ref = R.render(cena, { largura: W, altura: H, metodo: 'ssaa', k: 16, filtroSSAA: 'caixa' }).buffer.cov;
const linhasErro = ['metodo;rmse_niveis_de_cinza'];
for (const [nome, op] of metodos.concat([['ssaa_k2_caixa', { metodo: 'ssaa', k: 2 }], ['ssaa_k8_caixa', { metodo: 'ssaa', k: 8 }]])) {
  const c = R.render(cena, Object.assign({ largura: W, altura: H }, op)).buffer.cov;
  let s = 0;
  for (let i = 0; i < c.length; i++) s += (255 * (c[i] - ref[i])) ** 2;
  const rmse = Math.sqrt(s / c.length);
  linhasErro.push(`${nome};${rmse.toFixed(2)}`);
  console.log(`RMSE ${nome}`.padEnd(28), rmse.toFixed(2));
}
fs.writeFileSync(path.join(SAIDA, 'erro_vs_referencia.csv'), linhasErro.join('\n') + '\n');

fs.writeFileSync(path.join(SAIDA, 'tempos.csv'), linhasCSV.join('\n') + '\n');
console.log('\nImagens e tempos.csv salvos em', SAIDA);
