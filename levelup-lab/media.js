const base='/levelup/assets/lab/'
export const url=relative=>base+relative
const make=(profile,name,edition,angle,choices)=>choices.map(([it,en,light,dark],id)=>({
 profile,name,edition,angle,light,dark,id,tilt:profile==='off'?15:10,zoom:1,
 label:{name:it,en},file:url('model/'+profile+(profile==='off'?'':'-26')+'.glb'),
 map:profile==='off'?url('model/off-col'+id+'.webp'):null,
 views:Array.from({length:24},(_,j)=>url('model/'+(profile==='phone'&&!id?profile+'-26':profile+'-26v'+id)+'-'+j+'.webp'))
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

]
export const models=lines.map(l=>l[0])
export const offMaps=['off-normal','box-top','box-bottom'].map(key=>url('model/'+key+'.webp'))
export const reels=[['studio','Memento Studio'],['food','Memento Food'],['roma','Pizzeria Via Roma']].map(([key,title])=>({key,title,cover:url('reels/'+key+'.webp'),video:url('reels/'+key+'.mp4')}))
export const instagram=[
 'p/Dg-tYUWNCts','p/Dg8M6YLNUmv','p/Dg5H-A0vLrm','p/DgnSWTftw_g',
 'p/DgNouUNhNsw','p/DNYfodlJQ_g','reel/DFsxdVBvZiP'
].map(path=>'https://www.instagram.com/'+path+'/')
export const kraft=url('model/kraft.webp')
export const foodBase='/levelup/food/'
export const menu=[
 ["velvet", "Velvet", "Velvet", 16.0, ["Manzo 200 g", "Cheddar", "Maionese", "Cipolla", "Pomodoro", "Lattuga", "Pane artigianale", "Patate fritte"], ["Beef patty 200 g", "Cheddar", "Mayonnaise", "Onion", "Tomato", "Lettuce", "Artisan bun", "French fries"], [1, 3, 7, 10]],
 ["brace", "Brace", "Ember", 16.0, ["Manzo 200 g", "Bacon croccante", "Lattuga", "Pomodoro", "Maionese", "Ketchup", "Pane artigianale", "Patate fritte"], ["Beef patty 200 g", "Crispy bacon", "Lettuce", "Tomato", "Mayonnaise", "Ketchup", "Artisan bun", "French fries"], [1, 3, 7, 10]],
 ["tartare", "Tartare di manzo", "Beef tartare", 24.0, ["Manzo battuto al coltello", "Tuorlo", "Capperi", "Senape di Digione", "Erba cipollina", "Pane tostato"], ["Hand-cut beef", "Egg yolk", "Capers", "Dijon mustard", "Chives", "Sourdough toast"], [1, 3, 10]],
 ["crocchette", "Crocchette al tartufo", "Truffle croquettes", 10.0, ["Patate", "Parmigiano", "Tartufo nero", "Uovo", "Pangrattato"], ["Potatoes", "Parmesan", "Black truffle", "Egg", "Breadcrumbs"], [1, 3, 7]],
 ["tiramisu", "Tiramisù", "Tiramisu", 8.5, ["Mascarpone", "Savoiardi", "Caffè espresso", "Uovo", "Cacao"], ["Mascarpone", "Savoiardi biscuits", "Espresso", "Egg", "Cocoa"], [1, 3, 7]]
].map(([key,it,en,price,ingredients,english,allergens])=>({key,it,en,price,ingredients,english,allergens,photo:foodBase+'assets/menu/'+key+'-a.webp'}))
export const foodQR=url('food/memento-food.svg')
export const signature=foodBase+'assets/brand/signature.svg';
export const labAssets=[foodBase,kraft,...models.map(m=>m.file),...offMaps,...lines[0].map(m=>m.map),...lines.flat().flatMap(m=>m.views),
 ...reels.flatMap(r=>[r.cover,r.video]),signature,foodQR,...menu.map(d=>d.photo),'/levelup/lab/credits.txt']
