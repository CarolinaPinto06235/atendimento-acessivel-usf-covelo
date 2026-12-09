# Frases do telefone para gravar

O telefone para pessoas cegas pode usar uma voz humana em vez da voz sintética. Cada frase abaixo é um ficheiro separado.

**Como gravar:**

- **No programa instalado** (computador do servidor) ou **na versão do claude.ai**: na consola do secretariado, abra «Voz do telefone: gravações → Ver e gravar as frases», carregue em **● Gravar**, leia a frase e carregue em **■ Parar**. Pode ouvir e gravar de novo.
- **No telemóvel ou noutro programa**: grave cada frase num ficheiro MP3, M4A ou WAV, dê-lhe o nome indicado (por exemplo `boas_vindas.mp3`) e carregue-o na consola («Carregar ficheiro») ou ponha-o na pasta `audios/` do repositório.

**Dicas:** leia o texto exatamente como está, num sítio calmo e com o mesmo tom em todas as frases. Deixe um segundo de silêncio antes de falar e corte os silêncios longos no fim. Nos algarismos, diga só a palavra, com entoação neutra, porque o telefone junta-os para dizer números de utente e senhas (por exemplo «A, zero, um, três»).

O nome que a pessoa diz é sempre repetido pela voz sintética, porque não pode ser gravado antes. Se faltar alguma gravação, essa frase é dita pela voz sintética.


## Menu

| # | Ficheiro | Quando se ouve | Texto a ler |
| --- | --- | --- | --- |
| 1 | `boas_vindas.mp3` | Boas-vindas (ao pegar no telefone) | Olá, bem-vindo à USF Covelo. Está a falar com o assistente de atendimento. Use as teclas de 1 a 4 do comando. Prima 1 para saber como dar entrada na consulta. Prima 2 para saber que documentos trazer. Prima 3 para saber onde fica a sala da consulta. Prima 4 para dar entrada na consulta. Para ouvir esta mensagem de novo, prima asterisco. Para chamar o secretariado, prima o botão Ajuda, em baixo no comando. |
| 2 | `menu_curto.mp3` | Menu curto (depois de cada resposta) | Prima 1, 2, 3 ou 4 para outra opção, asterisco para repetir, ou o botão Ajuda para falar com o secretariado. |
| 3 | `info_checkin.mp3` | Tecla 1: Como dar entrada na consulta | Dar entrada na consulta envolve fornecer o seu cartão de cidadão e a confirmação da consulta. |
| 4 | `info_docs.mp3` | Tecla 2: O que trazer para a consulta | Os documentos necessários para a consulta são o cartão de cidadão para dar entrada na consulta e os exames requisitados pelo médico. |
| 5 | `info_consultorios.mp3` | Tecla 3: Onde ficam os consultórios | Para ter informações sobre onde fica a sala onde irá ter a sua consulta, consulte o secretariado. |
| 6 | `tecla_invalida.mp3` | Tecla sem opção | Essa tecla não tem opção. |

## Dar entrada

| # | Ficheiro | Quando se ouve | Texto a ler |
| --- | --- | --- | --- |
| 7 | `pedir_nome.mp3` | Pedir o nome | Para dar entrada na consulta, preciso de algumas informações sobre si. Diga o seu nome depois do sinal. |
| 8 | `ouvi_nome.mp3` | Antes de repetir o nome | Ouvi o seguinte nome: |
| 9 | `confirmar_nome.mp3` | Confirmar o nome | Prima 1 para confirmar, ou 2 para dizer de novo. |
| 10 | `sem_nome.mp3` | Não ouviu o nome | Não consegui ouvir o seu nome. Não faz mal: o secretariado confirma-o pelo número de utente. |
| 11 | `pedir_utente.mp3` | Pedir o número de utente | Marque o seu número de utente, com 9 algarismos, e prima cardinal. O número está no cartão de cidadão. |
| 12 | `utente_e.mp3` | Antes de repetir o número | O seu número de utente é |
| 13 | `confirmar_utente.mp3` | Confirmar o número | Prima 1 para confirmar, ou 2 para corrigir. |
| 14 | `utente_invalido.mp3` | Número com algarismos a menos | O número de utente tem 9 algarismos. Marque de novo e prima cardinal. |
| 15 | `utente_apagado.mp3` | Número apagado | Número apagado. Marque de novo o seu número de utente e prima cardinal. |
| 16 | `pedir_tel.mp3` | Telemóvel para SMS (com consentimento) | Se quiser receber uma mensagem no telemóvel quando o médico estiver pronto, marque o número e prima cardinal. Ao marcar o número, autoriza que seja usado só para este aviso; depois do aviso é apagado. Se não quiser, prima asterisco. |
| 17 | `tel_invalido.mp3` | Telemóvel inválido | O telemóvel tem 9 algarismos e começa por 9. Marque de novo e prima cardinal, ou prima asterisco se não quiser mensagem. |
| 18 | `entrada_registada.mp3` | Entrada registada (antes da senha) | A sua entrada está registada com a senha |
| 19 | `vai_receber_sms.mp3` | Vai receber SMS | Vai receber uma mensagem quando o médico estiver pronto. |
| 20 | `transferir.mp3` | Passar ao secretariado | Vou passar a chamada ao secretariado, que já tem o seu nome e número de utente. Aguarde um momento. |

## Secretariado

| # | Ficheiro | Quando se ouve | Texto a ler |
| --- | --- | --- | --- |
| 21 | `ligar_secretariado.mp3` | Botão Ajuda | Vou ligar ao secretariado. Aguarde um momento, por favor. |
| 22 | `atendeu.mp3` | O secretariado atendeu | O secretariado atendeu. Está agora a falar com um funcionário. |
| 23 | `ocupado.mp3` | Secretariado ocupado (ao fim de 1 minuto) | O secretariado está ocupado neste momento. Continue em linha, ou pouse o telefone e dirija-se ao balcão. |
| 24 | `chamada_terminou.mp3` | Chamada terminada | A chamada com o secretariado terminou. Pode pousar o telefone, ou prima cardinal para ouvir o menu. |
| 25 | `sem_microfone.mp3` | Microfone do telefone avariado | O secretariado tentou atender, mas o microfone do telefone não está a funcionar. Pouse o telefone e dirija-se ao balcão, por favor. |

## Algarismos e letra (para números e senhas)

| # | Ficheiro | Quando se ouve | Texto a ler |
| --- | --- | --- | --- |
| 26 | `num_0.mp3` | Algarismo 0 | Zero. |
| 27 | `num_1.mp3` | Algarismo 1 | Um. |
| 28 | `num_2.mp3` | Algarismo 2 | Dois. |
| 29 | `num_3.mp3` | Algarismo 3 | Três. |
| 30 | `num_4.mp3` | Algarismo 4 | Quatro. |
| 31 | `num_5.mp3` | Algarismo 5 | Cinco. |
| 32 | `num_6.mp3` | Algarismo 6 | Seis. |
| 33 | `num_7.mp3` | Algarismo 7 | Sete. |
| 34 | `num_8.mp3` | Algarismo 8 | Oito. |
| 35 | `num_9.mp3` | Algarismo 9 | Nove. |
| 36 | `letra_a.mp3` | Letra A (das senhas) | A. |

Total: 36 gravações.
