'use strict';

/* ==========================================================================
   BIBLIOTECA DE OBJETOS
   --------------------------------------------------------------------------
   id        → nome do arquivo em assets/objetos/<id>.webp
   name      → nome oficial (aparece no resultado)
   synonyms  → outras formas aceitas (acentos, maiúsculas e plural são tratados
               sozinhos; não precisa repetir "Maçã", "maçã", "maca")
   scale     → ajusta o tamanho de objetos muito finos (opcional)
   photo     → true para fotos retangulares (ganham cantos arredondados)
   adultOnly → true para itens que não aparecem no modo criança

   Variações são objetos diferentes. Para adicionar canetas de várias cores, crie
   itens separados (ex.: { id:'caneta-azul', name:'Caneta azul', synonyms:['caneta azul'] }
   e { id:'caneta-vermelha', name:'Caneta vermelha', ... }) e NÃO coloque "caneta"
   como sinônimo de nenhuma delas: assim "caneta azul" nunca vale como "caneta vermelha".
   ========================================================================== */
const OBJECTS = [
  { id: 'banana',      name: 'Banana',      synonyms: ['cacho de banana', 'penca de banana'] },
  { id: 'bola',        name: 'Bola',        synonyms: ['bola de futebol', 'bola de couro', 'pelota'] },
  { id: 'boneca',      name: 'Boneca',      synonyms: ['boneco', 'bonequinha', 'roblox'], scale: 1.1 },
  { id: 'cachorro',    name: 'Cachorro',    synonyms: ['cao', 'caes', 'cachorrinho', 'cachorra', 'dog', 'doguinho'], scale: 1.1 },
  { id: 'caderno',     name: 'Caderno',     synonyms: ['agenda', 'caderneta', 'caderno azul'] },
  { id: 'calculadora', name: 'Calculadora', synonyms: ['calculadora de mesa'] },
  { id: 'caneta',      name: 'Caneta',      synonyms: ['caneta azul', 'esferografica', 'bic', 'caneta bic'] },
  { id: 'carne',       name: 'Carne',       synonyms: ['rabada', 'rabo de boi', 'pedaco de carne', 'peca de carne', 'osso', 'ossobuco'] },
  { id: 'cerveja',     name: 'Cerveja',     synonyms: ['lata de cerveja', 'cerva', 'brahma', 'lata'], scale: 1.1, adultOnly: true },
  { id: 'copo',        name: 'Copo',        synonyms: ['copo termico', 'copo stanley', 'stanley', 'caneca', 'caneca termica', 'garrafa termica'], scale: 1.1 },
  { id: 'dinossauro',  name: 'Dinossauro',  synonyms: ['dino', 'dinossaurio', 't rex', 'trex', 'tiranossauro', 'tiranossauro rex', 'raptor'] },
  { id: 'fone',        name: 'Fone',        synonyms: ['fone de ouvido', 'fones de ouvido', 'headphone', 'headset', 'fone jbl', 'jbl'] },
  { id: 'gato',        name: 'Gato',        synonyms: ['gatinho', 'gata', 'gato siames', 'siames'], scale: 1.05 },
  { id: 'leao',        name: 'Leão',        synonyms: ['leoes', 'leao macho'] },
  { id: 'macaco',      name: 'Macaco',      synonyms: ['macaquinho', 'mico', 'primata', 'macaca'], photo: true },
  { id: 'martelo',     name: 'Martelo',     synonyms: ['martelo de unha', 'martelinho'], scale: 1.15 },
  { id: 'meia',        name: 'Meia',        synonyms: ['meiao', 'meia preta', 'par de meias'], scale: 1.1 },
  { id: 'mola',        name: 'Mola',        synonyms: ['espiral', 'mola de aco'] },
  { id: 'mao',         name: 'Mão',         synonyms: ['mao aberta', 'maos'], scale: 1.05 },
  { id: 'peixe',       name: 'Peixe',       synonyms: ['peixinho', 'nemo', 'peixe palhaco', 'palhaco'] },
  { id: 'pente',       name: 'Pente',       synonyms: ['pente de cabelo', 'pente amarelo'], scale: 1.35 },
  { id: 'pizza',       name: 'Pizza',       synonyms: ['fatia de pizza', 'pedaco de pizza', 'pizza de calabresa'] },
  { id: 'sapato',      name: 'Sapato',      synonyms: ['calcado', 'sapato preto', 'sapatinho', 'sapato de seguranca', 'tamanco'] },
  { id: 'tesoura',     name: 'Tesoura',     synonyms: ['tesoura de cabelo', 'tesourinha'], scale: 1.1 },
  { id: 'tomate',      name: 'Tomate',      synonyms: ['tomatinho', 'tomate cereja', 'tomate italiano'], scale: 1.05 },
  { id: 'esmalte',     name: 'Esmalte',     synonyms: ['esmalte de unha', 'esmalte rosa', 'unha'], scale: 1.3 },
  { id: 'maca',        name: 'Maçã',        synonyms: ['maca vermelha', 'maca'] },
].map((o) => ({ ...o, img: CONFIG.paths.objects + o.id + '.webp' }));

const OBJECT_BY_ID = new Map(OBJECTS.map((o) => [o.id, o]));
