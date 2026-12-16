const base='/levelup/assets/lab/'
export const url=relative=>base+relative
const make=(profile,name,edition,angle,choices)=>choices.map(([it,en,light,dark],id)=>({
 profile,name,edition,angle,light,dark,id,tilt:profile==='off'?15:10,zoom:1,
 label:{name:it,en},file:url('model/'+profile+(profile==='off'?'':'-20')+'.glb'),
 map:profile==='off'?url('model/off-col'+id+'.webp'):null,
 views:Array.from({length:24},(_,j)=>url('model/'+(profile==='lvx'||profile==='phone'&&!id?profile+'-20':profile+'-v'+id)+'-'+j+'.webp'))
}))
export const lines=[
 make('off','OFF','LOW TOP',12,[
  ['Gesso','Chalk','#f2f1e9','#747779'],['Arancio','Tangerine','#fd7840','#9b321c'],['Cobalto','Cobalt','#668dfa','#193789'],
  ['Laguna','Lagoon','#56dcc4','#067f7d'],['Atelier','Atelier','#fa9d9c','#743651']
 ]),
 make('phone','iPhone','17 PRO MAX',206,[
  ['Arancio cosmico','Cosmic orange','#ff8947','#b83b19'],['Argento','Silver','#d1d1cf','#767774'],['Blu notte','Midnight blue','#4665a3','#202c4a'],
  ['Grafite','Graphite','#505158','#282830'],['Titanio sabbia','Sand titanium','#dbc2a0','#826548']
 ]),
 make('lvx','LVX','HIGH TOP',-59,[['Cenere','Ash','#d7e1ea','#44526a']])
]
export const models=lines.map(l=>l[0])
export const offMaps=['off-normal','box-top','box-bottom'].map(key=>url('model/'+key+'.webp'))
export const reels=[['studio','Memento Studio'],['food','Memento Food'],['roma','Pizzeria Via Roma']].map(([key,title])=>({key,title,cover:url('reels/'+key+'.webp'),video:url('reels/'+key+'.mp4')}))
export const menu=[
 ['brace','Brace','Ember',16,'Manzo, bacon croccante e patate fritte','Beef, crispy bacon and fries'],
 ['tartare','Tartare di manzo','Beef tartare',24,'Tuorlo, capperi e senape di Digione','Egg yolk, capers and Dijon mustard'],
 ['crocchette','Crocchette al tartufo','Truffle croquettes',10,'Patate, Parmigiano e tartufo nero','Potatoes, Parmesan and black truffle'],
 ['tiramisu','Tiramisù','Tiramisu',8.5,'Mascarpone, savoiardi, caffè e cacao','Mascarpone, ladyfingers, coffee and cocoa']
].map(([key,it,en,price,description,english])=>({key,it,en,price,description,english,photo:url('food/'+key+'-a.webp'),screen:url('food/'+key+'-preview.webp'),code:url('food/qr-'+key+'.svg'),link:'https://mementofood.vercel.app/#item/'+key}));
export const signature=url('food/signature.svg');
export const labAssets=[...models.map(m=>m.file),...offMaps,...lines[0].map(m=>m.map),...lines.flat().flatMap(m=>m.views),
 ...reels.flatMap(r=>[r.cover,r.video]),signature,...menu.flatMap(d=>[d.photo,d.screen,d.code]),'/levelup/lab/credits.txt']
