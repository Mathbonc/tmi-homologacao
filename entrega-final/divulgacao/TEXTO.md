# Dá para confiar num robô cuja IA ninguém consegue abrir?

**Chamada:** Colegas fizeram papel de inspetores de robôs e liberaram cérebros com defeito mesmo depois de vê-los falhar. O projeto virou uma ferramenta que mostra onde a IA erra.

Nos próximos anos, robôs de galpão e de fábrica tendem a ser pilotados por redes neurais, programas que aprendem com exemplos em vez de seguir regras escritas à mão. Isso traz um problema novo. Ninguém consegue abrir uma rede neural e conferir se ela está certa. Como decidir, então, se o robô pode trabalhar?

Para investigar isso, montei um galpão simulado com sete robôs diferentes e quatro "cérebros", programas que pilotam qualquer um deles. Só um dos quatro era bom. Cada um dos outros tinha um ponto cego escondido: um não sabia guiar a empilhadeira, outro se perdia quando precisava sair de costas, outro não pilotava robôs que andam de lado. Seis colegas da disciplina fizeram o papel de inspetores e decidiram quais cérebros liberar. Uma parte testou na mão, outra usou um relatório automático.

O resultado surpreendeu. Todos os erros foram liberar um cérebro com defeito, e em quase todos a pessoa tinha visto o robô falhar. Um cérebro que aparecia com 90 a 95% de sucesso no relatório foi liberado por quatro das seis pessoas. E muita gente queria liberar "com exceção": tudo, menos a empilhadeira.

Por isso, o projeto final é uma ferramenta de validação. Ela roda milhares de corridas simuladas e mostra robô por robô onde o cérebro falha. Compara cada falha com um piloto de referência para saber se a culpa é do cérebro ou do próprio robô. E diz o que ainda precisa ser testado no mundo real. O experimento teve só seis pessoas: é uma pista, não uma prova.

Experimente: https://mathbonc.github.io/tmi-homologacao/validacao.html (funciona melhor no computador). O experimento original está em https://mathbonc.github.io/tmi-homologacao/

**Assinatura:** Matheus Bonc
