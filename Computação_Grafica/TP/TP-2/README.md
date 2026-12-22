# TP-2 - Computação Gráfica

Rasterizador 2D com antialiasing, feito em dupla. Cada pixel é calculado em um buffer próprio, sem funções de desenho do canvas. O enunciado está em `Enunciado.pdf`.

## Algoritmos

- Retas: Bresenham
- Circunferência: ponto médio
- Polígonos: preenchimento por scan line
- Antialiasing por superamostragem (SSAA), com fator k e filtros caixa e tenda
- Antialiasing por amostragem de área, com filtros caixa e cone

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `rasterizador.js` | Leitura da cena, rasterização e antialiasing |
| `index.html`, `app.js`, `estilo.css` | Interface: editor de cena, parâmetros, lupa e exportação PNG |
| `cenas.js` | Cenas de exemplo |
| `gerar_imagens.js` | Gera as imagens de comparação, os tempos e o erro (RMSE) |

## Executar

Abrir `codigo/index.html` no navegador.

## Gerar imagens

Requer Node.js 14 ou mais novo.

```
cd codigo
node gerar_imagens.js
```

As imagens e os arquivos `tempos.csv` e `erro_vs_referencia.csv` são salvos em `imagens/`, ao lado de `codigo/`.
