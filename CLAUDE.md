# Instruções para o Claude

Responda em português.

## Economia de tokens (skill codigo-enxuto)

Corte desperdício, não raciocínio.

- Localize antes de ler: `grep -n`/`rg` e leitura por intervalo de linhas em arquivos grandes. Não releia arquivo que acabou de editar.
- Edite pontualmente (Edit). Reescreva o arquivo inteiro só se for novo ou se a mudança tocar quase tudo. Não mexa em código fora do pedido.
- Limite a saída de comandos (`| tail -n 40`, `-q`, `--silent`, grep nos logs) e rode o teste específico do que mudou.
- Respostas curtas: não cole no chat código já gravado em arquivo, não recapitule passos. Diga o que mudou e onde.
- Pedido ambíguo e caro de refazer: uma pergunta curta antes. Pedido claro: comece direto.
- Nunca economize em: ler o trecho antes de editar, casos de borda, tratamento de erro, segurança (chaves, injeção, RLS) e o teste que prova que funciona. Entre economizar e acertar, acerte.
