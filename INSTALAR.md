# Instalar o Atendimento Acessível na USF Covelo

Este guia instala o programa em três tipos de aparelho, todos ligados à rede da USF:

| Aparelho | O que faz | O que se instala |
| --- | --- | --- |
| **Computador do secretariado** | Consola do secretariado e **servidor** (passa as mensagens e as chamadas entre os aparelhos) | `instalar\Instalar-Secretariado.bat` |
| **Ecrã tátil dos utentes** (com o telefone com Braille) | Informação, língua gestual, conversa escrita, dar entrada e telefone | `instalar\Instalar-Ecra-Tatil.bat` |
| **Televisão da sala de espera** (opcional) | Mostra a senha chamada e o gabinete | `instalar\Instalar-Sala-de-Espera.bat` |

> Faça a primeira instalação com os **Serviços de Sistemas de Informação da ULS**: é preciso uma conta de administrador e mexer na firewall. Os ficheiros de instalação foram escritos para Windows 10 e 11 e ainda têm de ser experimentados num computador da ULS.

---

## 1. O que é preciso

- Windows 10 ou 11 em todos os aparelhos, com o **Microsoft Edge** (já vem com o Windows) ou o Google Chrome.
- Todos os aparelhos na **mesma rede** da USF.
- No computador do secretariado:
  - **Node.js** (versão LTS), que o instalador tenta instalar sozinho;
  - um **auricular com microfone**, para atender as chamadas do telefone.
- No ecrã tátil:
  - o **teclado Braille** (0–9, \*, #, Ajuda), ligado por USB;
  - o **auscultador** com microfone, reconhecido pelo Windows como dispositivo de som.
- Um **IP fixo** para o computador do secretariado (pedir aos Serviços de Sistemas de Informação), para o ecrã o encontrar sempre no mesmo endereço.

## 2. Descarregar o programa

1. Abra https://github.com/CarolinaPinto06235/atendimento-acessivel-usf-covelo
2. Carregue em **Code → Download ZIP**.
3. Extraia o ZIP para `C:\AtendimentoUSFCovelo`. A pasta deve ter `index.html`, `servidor` e `instalar`.

A pasta completa só é precisa no computador do secretariado. No ecrã tátil e na sala de espera basta a pasta `instalar`.

## 3. Computador do secretariado

1. Na pasta `instalar`, clique com o botão direito em **`Instalar-Secretariado.bat` → Executar como administrador**.
2. Se o Node.js não estiver instalado, o instalador instala-o. Depois, feche a janela e execute o ficheiro outra vez.
3. O instalador:
   - abre a porta 8080 da firewall, só para a rede interna;
   - põe o servidor e a consola a arrancar sozinhos quando o Windows inicia;
   - cria o atalho **«Secretariado USF Covelo»** no ambiente de trabalho;
   - mostra o **nome e o IP** deste computador. **Anote-os.**
4. Na consola, entre com a palavra-passe do secretariado.
5. Da primeira vez, quando o Edge perguntar, **permita o microfone**.

A janela «Servidor USF Covelo» fica minimizada na barra de tarefas. **Não a feche**: é ela que liga o ecrã tátil ao secretariado. Os dados ficam só em memória. Se o computador for desligado, as conversas e as entradas do dia desaparecem, como manda a proteção de dados.

## 4. Ecrã tátil

1. Ligue ao computador do ecrã o teclado Braille e o auscultador.
2. Em **Definições → Sistema → Som**, escolha o auscultador como dispositivo de **saída** e de **entrada**. É por aí que se ouvem a voz do assistente e a chamada com o secretariado.
3. Para o assistente falar português de Portugal, instale a voz:
   - **Definições → Hora e idioma → Voz → Adicionar vozes → Português (Portugal)**.
   - Com internet, o Edge também tem vozes naturais em pt-PT.
4. Execute **`instalar\Instalar-Ecra-Tatil.bat`** e escreva o nome ou o IP do computador do secretariado.
5. O ecrã abre em ecrã inteiro, sem barra do navegador, e volta a abrir sozinho sempre que o Windows arranca.
6. Um funcionário entra com o **código do ecrã tátil**. A partir daí, o ecrã fica bloqueado para os utentes.
   - Para sair: 5 toques seguidos no logótipo do ecrã e o código.

### Configurar as teclas do telefone

O programa já reconhece os algarismos 0–9, `*`, `#`, a tecla `A` (Ajuda) e a barra de espaço ou `F9` (pegar ou pousar). Se o teclado ou o gancho do auscultador enviarem outras teclas:

1. No ecrã, abra `http://<computador-do-secretariado>:8080/?teste-teclas=1#ecra`. Cada tecla que carregar aparece no ecrã com o nome técnico (por exemplo `code="NumpadEnter"`).
2. Abra `Instalar-Ecra-Tatil.bat` com o Bloco de Notas e preencha a linha `TECLAS`, por exemplo:
   ```
   set "TECLAS=gancho:F9,ajuda:F10,asterisco:NumpadMultiply,cardinal:NumpadEnter"
   ```
3. Execute o instalador outra vez.

Se o auscultador não tiver gancho, o telefone «pega» com qualquer tecla e «pousa» sozinho ao fim de 3 minutos sem uso.

### Vídeos do intérprete e voz do telefone

Na consola do secretariado, separador **«Conteúdos do ecrã»**, use **«Adicionar ficheiros do computador»** em «Vídeos do intérprete» ou em «Voz do telefone». Os ficheiros ficam nas pastas `videos` e `audios` do servidor e passam logo para o ecrã e para o telefone. O texto de cada frase está em `GRAVACOES.md`.

### Alterar os textos do ecrã

Na consola do secretariado, separador **«Conteúdos do ecrã»**, carregue em **«✎ Editar o ecrã dos utentes»**. As alterações ficam guardadas na pasta `dados` do computador do servidor. Para não as perder ao mudar de computador, copie essa pasta para o computador novo.

## 5. Televisão da sala de espera

Execute `instalar\Instalar-Sala-de-Espera.bat`, escreva o nome ou o IP do computador do secretariado e entre com o código do ecrã tátil.

## 6. Verificar que está tudo a funcionar

| # | Teste | Resultado esperado |
| --- | --- | --- |
| 1 | No topo da consola do secretariado | «Ligado ao servidor da USF · 2 aparelhos ligados» (3 com a sala de espera) |
| 2 | No ecrã tátil, escrever ao secretariado | A mensagem aparece na consola, com som |
| 3 | No ecrã tátil, dar entrada na consulta | A mensagem «Nova entrada na consulta» aparece na consola |
| 4 | Pegar no telefone e carregar em **Ajuda**; no secretariado, **Atender chamada** | As duas pessoas ouvem-se. «Em chamada» com o tempo a contar |
| 5 | Pousar o telefone | A chamada termina no secretariado |
| 6 | No secretariado, «Médico pronto» numa entrada | A senha aparece na televisão da sala de espera |

## 7. Problemas comuns

| Problema | O que fazer |
| --- | --- |
| «Sem ligação ao servidor da USF» | Confirmar que o computador do secretariado está ligado e que a janela «Servidor USF Covelo» está aberta. O ecrã volta a ligar sozinho. |
| O ecrã não encontra o secretariado | Confirmar o IP e a regra da firewall «Atendimento USF Covelo» (porta TCP 8080). |
| A chamada não liga | Confirmar o microfone do secretariado (permissão no Edge) e o auscultador do ecrã (Definições → Som). |
| O assistente não fala | Instalar a voz Português (Portugal) no Windows (ponto 4.3). |
| O assistente fala na coluna e não no auscultador | Escolher o auscultador como saída de som do Windows. |
| Esqueceram-se do código do ecrã | Os códigos não estão escritos no programa. Pedir à pessoa responsável. Para criar códigos novos, ver o README, secção «Entrar e bloqueio do ecrã tátil». |

## 8. Desinstalar

Execute `instalar\Desinstalar.bat` em cada aparelho. Remove os atalhos, o arranque automático e a regra da firewall.

## 9. Para a versão definitiva (Serviços de Sistemas de Informação)

O piloto funciona com estes ficheiros. Para uso permanente na ULS, recomenda-se:

- **HTTPS com certificado da ULS** no servidor. Assim deixa de ser preciso o ajuste do Edge que permite o microfone num endereço `http://`.
- **Servidor numa máquina da ULS** (por exemplo, uma máquina virtual), em vez do computador do secretariado, e várias consolas de secretariado ligadas a ele.
- **Modo quiosque do Windows** («Acesso atribuído») no ecrã tátil, para que nem o Alt+F4 o feche.
- **Contas individuais** para o secretariado, em vez de uma palavra-passe partilhada.
- **Ligação ao sistema clínico** (entrada na consulta) e ao serviço de **SMS** do SNS, em vez das simulações.
- **Plano de atualizações:** descarregar a nova versão, substituir a pasta e reiniciar o servidor.
