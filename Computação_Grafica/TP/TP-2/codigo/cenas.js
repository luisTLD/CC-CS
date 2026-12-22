// Cenas de exemplo, no mesmo formato aceito pelo editor
(function (root) {
  var CENAS = {
    'Cena completa': [
      '# Cena de demonstração: retas, circunferências e polígonos',
      'janela 0 0 160 100',
      '',
      '# leque de retas (mostra o "serrilhado" em várias inclinações)',
      'linha 10 10 70 12',
      'linha 10 10 70 25',
      'linha 10 10 70 40',
      'linha 10 10 60 55',
      'linha 10 10 45 65',
      'linha 10 10 25 70',
      '',
      '# circunferências concêntricas e um disco preenchido',
      'circulo 115 65 28',
      'circulo 115 65 20 esp=2',
      'circulo 115 65 8 preenchido',
      '',
      '# estrela preenchida (polígono côncavo, regra par-ímpar)',
      'poligono 115 30 119 20 130 20 121 13 125 2 115 9 105 2 109 13 100 20 111 20 preenchido',
      '',
      '# triângulo fino preenchido e contorno de pentágono',
      'poligono 20 80 75 95 22 86 preenchido',
      'poligono 40 30 55 36 52 50 36 50 32 36 esp=2',
      '',
      '# moldura',
      'poligono 1 1 159 1 159 99 1 99'
    ].join('\n'),

    'Leque de retas': [
      'janela 0 0 100 100',
      'linha 5 5 95 10', 'linha 5 5 95 20', 'linha 5 5 95 35', 'linha 5 5 95 50',
      'linha 5 5 95 65', 'linha 5 5 95 80', 'linha 5 5 95 95', 'linha 5 5 80 95',
      'linha 5 5 65 95', 'linha 5 5 50 95', 'linha 5 5 35 95', 'linha 5 5 20 95', 'linha 5 5 10 95'
    ].join('\n'),

    'Círculos': [
      'janela 0 0 100 100',
      'circulo 50 50 45', 'circulo 50 50 35 esp=2', 'circulo 50 50 25 esp=3',
      'circulo 50 50 15', 'circulo 50 50 6 preenchido'
    ].join('\n'),

    'Polígonos preenchidos': [
      'janela 0 0 100 100',
      'poligono 10 10 45 15 30 45 preenchido',
      'poligono 55 10 90 10 90 45 55 45 preenchido',
      'poligono 10 55 40 55 25 85 esp=2',
      'poligono 50 95 54 62 87 62 60 50 70 18 50 38 30 18 40 50 13 62 46 62 preenchido'
    ].join('\n')
  };
  if (typeof module === 'object' && module.exports) module.exports = CENAS;
  else root.CENAS = CENAS;
})(typeof self !== 'undefined' ? self : this);
