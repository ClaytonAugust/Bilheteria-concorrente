# Bilheteria concorrente

Projeto final de Paradigmas de Linguagens de Programação. Enunciado completo no Blackboard.

Os arquivos de `src/` que vocês escrevem já existem, vazios; o `tipos.ts` e o `servidor.ts` vêm prontos. O que vai em cada um está no passo
indicado do enunciado:

| Arquivo | Passo do enunciado |
| :--- | :--- |
| `src/tipos.ts` (pronto) | 1: os tipos |
| `src/regras.ts` | 2: meia-entrada |
| `src/preco.ts` | 3: preço (funcional) |
| `src/dominio.ts` | 4: evento e erros (orientado a objetos) |
| `src/bilheteria.ts` | 5: a venda, onde a concorrência aparece |
| `src/servidor.ts` (pronto) e `src/main.ts` | 6: ligar o servidor |

Não alterem `src/pagamento.ts`, `src/servidor.ts`, `src/bench.ts` nem `testes/`: a correção usa os originais.

Para começar, sigam o `GUIA.md`. Depois dele, os comandos são:

```bash
npm install
npm test          # correção automática: mostra os pontos
npm start         # serviço em http://localhost:3000
npm run bench     # com o serviço no ar: 200 pedidos simultâneos no evento 1, dois por poltrona
```

Exemplo de pedido:

```bash
curl -X POST localhost:3000/reservas -H 'Content-Type: application/json' \
  -d '{"eventoId":1,"ingressos":[{"nome":"Ana","idade":20,"estudante":true,"pcd":false,"poltrona":7}]}'
```

---

## Preencham (avaliado no vídeo)

**Link do vídeo:** 

### Integrantes

| Nome | Usuário do GitHub | Parte principal |
| :--- | :--- | :--- |
| Clayton Augusto| ClaytonAugust |Implementação, integração e manutenção do código TypeScript |
| Gabriel Gonzaga| Gabri3lGonzaga|Execução de testes, validação do sistema, benchmark e documentação dos resultados|

### Decisões

1. **Concorrência.** Como vocês garantem que duas pessoas não ficam com a mesma poltrona? Onde estava o
   `await` perigoso?
2. **OO.** O que o `Evento` esconde e por quê? Por que o `reservar` é tudo ou nada? Por que os erros são uma hierarquia de classes?
3. **Funcional.** O que ganhamos com `preco.ts` puro? Como vocês testariam ele sem subir o servidor?
4. **Se fosse em outro paradigma.** Escolham uma das partes e expliquem como ficaria em outro
   paradigma, e se ficaria melhor ou pior.
5. **Concorrente × paralelo.** O Node roda o JavaScript numa linha só: os pedidos de vocês são
   concorrentes, não paralelos. O que mudaria se a venda rodasse em vários núcleos ao mesmo tempo?

## Respostas para a apresentação

1. **Concorrência:** cada pedido valida e marca suas poltronas de forma síncrona antes de chegar ao `await` do pagamento. Como o JavaScript executa esse trecho sem ceder o controle, o próximo pedido já encontra as poltronas ocupadas. Assim, somente pedidos com poltronas livres chegam à operadora.
2. **OO:** `Evento` mantém o conjunto de poltronas vendidas em um campo privado (`#poltronasVendidas`) e expõe apenas a quantidade disponível e `info()`. O método `reservar` valida a lista inteira antes de alterar o conjunto, garantindo o comportamento tudo ou nada. A hierarquia de erros reúne erros de negócio e associa cada tipo ao status HTTP apropriado.
3. **Funcional:** as funções de `preco.ts` não alteram os argumentos nem dependem de estado externo. `map` cria um ingresso para cada pessoa e `reduce` soma os valores. Isso permite testar os cálculos isoladamente, sem servidor ou banco de dados.
4. **Outro paradigma:** a regra de meia-entrada poderia ser representada por classes (orientação a objetos), com diferentes tipos de beneficiário. Para uma regra pequena e sem estado, a função pura é mais direta e simples de testar; classes poderiam acrescentar complexidade desnecessária.
5. **Concorrente × paralelo:** concorrência significa que várias operações avançam no mesmo período, alternando durante as esperas assíncronas. Paralelismo significa executar operações literalmente ao mesmo tempo em núcleos diferentes. Em vários núcleos seria necessário proteger o estado compartilhado das poltronas com mecanismo de sincronização ou armazenamento transacional, para evitar reservas duplicadas.

### Resultados do bench

Preencham a tabela abaixo executando o bench no computador do grupo. Os resultados variam porque a operadora falsa tem 10% de chance de falha e latência simulada.

| Cenário | Pedidos | Tempo (ms) | Vendidos | Poltrona ocupada | Falha de pagamento |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Padrão (`main.ts`) | 200 | 201 | 91 | 100 | 9 |

Média de 3 execuções: 200 pedidos, 205,3 ms, 92 vendidos, 100 poltronas ocupadas e 8 falhas de pagamento. Ambiente: AMD Ryzen 5 8400F (ASRock B650M-H/M.2+), Windows 11 Pro 10.0.26300.

**O que os números mostram:** para cada poltrona, apenas uma reserva pode avançar para o pagamento. As demais tentativas recebem HTTP 409. As cobranças aprovadas geram HTTP 201; falhas da operadora ou estouro do tempo limite geram HTTP 502 e liberam as poltronas para nova tentativa.
