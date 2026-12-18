const base='/levelup/assets/lab/'
export const url=relative=>base+relative
const rev=k=>['off','phone'].includes(k)?'-32':'-34'
const make=(profile,name,edition,angle,choices)=>choices.map(([it,en,light,dark],id)=>({
 profile,name,edition,angle,light,dark,id,rubber:profile==='off'?[1,0,1,-1,-1][id]:0,tilt:profile==='off'?15:profile==='porsche'?11:profile==='gpu'?8:profile==='aorus'?6:10,zoom:profile==='gpu'?.89:1,
 label:{name:it,en},file:url('model/'+profile+rev(profile)+'.glb'),
 screen:profile==='phone'?url('model/home-'+id+'.webp'):null,
 map:profile==='off'?url('model/off-32-'+['decal','tangerine','ocean','obsidian','mint'][id]+'.webp'):null,
 views:Array.from({length:24},(_,j)=>url('model/'+profile+'-34v'+id+'-'+j+'.webp'))
}))
export const lines=[
 make('off','OFF','LOW TOP',12,[
  ['White · Decal','White · Decal','#f1f0eb','#727375'],['Mandarino','Tangerine','#ee8154','#fff4e8'],['Oltremare','Ocean','#646ad5','#f3f5fa'],
  ['Ossidiana','Obsidian','#222227','#79787b'],['Menta','Mint','#73ddaf','#fffaf6']
 ]),
 make('phone','iPhone','17 PRO MAX',206,[
  ['Arancio cosmico','Cosmic orange','#ff8947','#b83b19'],['Argento','Silver','#d1d1cf','#767774'],['Blu notte','Midnight blue','#4665a3','#202c4a'],
  ['Grafite','Graphite','#505158','#282830'],['Titanio sabbia','Sand titanium','#dbc2a0','#826548']
 ]),
 make('porsche','918','PORSCHE SPYDER',36,[
  ['Argento GT','GT Silver','#b5bbc2','#444952'],['Rosso corsa','Racing red','#dd251b','#64130e'],['Blu zaffiro','Sapphire blue','#1759af','#112246'],
  ['Giallo racing','Racing yellow','#ffbf11','#78571e'],['Verde bosco','Forest green','#1a6956','#0c2622']
 ]),
 make('gpu','RTX','3090 ROG STRIX',-12,[
  ['Bianco artico','Arctic white','#f0f3f6','#8c939b'],['Grafite','Graphite','#42454d','#181821'],['Titanio','Titanium','#b49d86','#5f4c38'],
  ['Cobalto','Cobalt','#3057be','#131934'],['Corallo','Coral','#ff694f','#6c2a2a']
 ]),
 make('aorus','TRX40','AORUS XTREME',-17,[
  ['Grafite','Graphite','#a7a9af','#33353a'],['Ghiaccio','Ice','#73ceff','#214565'],['Rame','Copper','#f58542','#63332a'],
  ['Viola','Violet','#ac8eff','#453468'],['Giada','Jade','#4dedc6','#145341']
 ]),
]
export const models=lines.map(l=>l[0])
export const offMaps=['off-normal','box-top'].map(key=>url('model/'+key+'-32.webp'))
export const reels=[
 ['studio','Memento Studio',27],['food','Memento Food',27],
 ['hyper','Hyper · From Boring to Memento',28],['dental','Memento Dental',28],
 ['auren','Auren',28],['off','OFF · Low Top',29,false],['knives','Memento Knives',28],['roma','Pizzeria Via Roma',27]
].map(([key,title,rev,hasAudio=true])=>({key,title,hasAudio,cover:url('reels/'+key+(key==='studio'?'-31':'')+'.webp'),video:url('reels/'+key+'-'+rev+'.mp4')}))
export const inlays=lines[0].map(m=>url('model/inlay-31-'+m.id+'.webp'))
export const kraft=url('model/kraft.webp')
export const foodBase='/levelup/food/'
export const menu=[["velvet", "Velvet", "Velvet", 16.0, ["Manzo 200 g", "Cheddar", "Maionese", "Cipolla", "Pomodoro", "Lattuga", "Pane artigianale", "Patate fritte"], ["Beef patty 200 g", "Cheddar", "Mayonnaise", "Onion", "Tomato", "Lettuce", "Artisan bun", "French fries"]], ["brace", "Brace", "Ember", 16.0, ["Manzo 200 g", "Bacon croccante", "Lattuga", "Pomodoro", "Maionese", "Ketchup", "Pane artigianale", "Patate fritte"], ["Beef patty 200 g", "Crispy bacon", "Lettuce", "Tomato", "Mayonnaise", "Ketchup", "Artisan bun", "French fries"]], ["avocado", "Avocado", "Avocado", 17.0, ["Manzo 200 g", "Guacamole", "Cetriolini", "Salsa burger", "Cheddar", "Pane artigianale", "Patate fritte"], ["Beef patty 200 g", "Guacamole", "Pickles", "Burger sauce", "Cheddar", "Artisan bun", "French fries"]], ["panna-cotta", "Panna cotta", "Panna cotta", 8.0, ["Panna", "Vaniglia", "Frutti di bosco", "Zucchero", "Gelatina"], ["Cream", "Vanilla", "Berries", "Sugar", "Gelatine"]], ["tiramisu", "Tiramisù", "Tiramisu", 8.5, ["Mascarpone", "Savoiardi", "Caffè espresso", "Uovo", "Cacao"], ["Mascarpone", "Savoiardi biscuits", "Espresso", "Egg", "Cocoa"]]].map(([key,it,en,price,ingredients,english])=>({key,it,en,price,ingredients,english,photo:foodBase+'assets/menu/'+key+'-a.webp'}))
export const foodQR=url('food/memento-food.svg')
export const signature=foodBase+'assets/brand/signature.svg';
export const labAssets=[foodBase,kraft,...inlays,...models.map(m=>m.file),...offMaps,...lines[1].map(m=>m.screen),...lines[0].map(m=>m.map),...lines.flat().flatMap(m=>m.views),
 ...reels.flatMap(r=>[r.cover,r.video]),signature,foodQR,...menu.map(d=>d.photo),'/levelup/lab/credits.txt']
