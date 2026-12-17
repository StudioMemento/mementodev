const base='/levelup/assets/lab/'
export const url=relative=>base+relative
const make=(profile,name,edition,angle,choices)=>choices.map(([it,en,light,dark],id)=>({
 profile,name,edition,angle,light,dark,id,tilt:profile==='off'?15:10,zoom:1,
 label:{name:it,en},file:url('model/'+profile+(profile==='off'?'':'-26')+'.glb'),
 map:profile==='off'?url('model/off-27-'+['decal','tangerine','ocean','obsidian','mint'][id]+'.webp'):null,
 views:Array.from({length:24},(_,j)=>url('model/'+(profile==='phone'&&!id?profile+'-26':profile+(profile==='off'?'-27v':'-26v')+id)+'-'+j+'.webp'))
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
export const reels=[['studio','Memento Studio'],['food','Memento Food'],['roma','Pizzeria Via Roma']].map(([key,title])=>({key,title,cover:url('reels/'+key+'.webp'),video:url('reels/'+key+'-27.mp4')}))
export const kraft=url('model/kraft.webp')
export const foodBase='/levelup/food/'
export const menu=[["velvet", "Velvet", "Velvet", 16.0, ["Manzo 200 g", "Cheddar", "Maionese"], ["Beef patty 200 g", "Cheddar", "Mayonnaise"]], ["brace", "Brace", "Ember", 16.0, ["Manzo 200 g", "Bacon croccante", "Lattuga"], ["Beef patty 200 g", "Crispy bacon", "Lettuce"]], ["avocado", "Avocado", "Avocado", 17.0, ["Manzo 200 g", "Guacamole", "Cetriolini"], ["Beef patty 200 g", "Guacamole", "Pickles"]], ["millefoglie", "Millefoglie", "Millefeuille", 9.0, ["Pasta sfoglia", "Crema pasticcera", "Vaniglia"], ["Puff pastry", "Custard", "Vanilla"]], ["tiramisu", "Tiramisù", "Tiramisu", 8.5, ["Mascarpone", "Savoiardi", "Caffè espresso"], ["Mascarpone", "Savoiardi biscuits", "Espresso"]]].map(([key,it,en,price,ingredients,english])=>({key,it,en,price,ingredients,english,photo:foodBase+'assets/menu/'+key+'-a.webp'}))
export const foodQR=url('food/memento-food.svg')
export const signature=foodBase+'assets/brand/signature.svg';
export const labAssets=[foodBase,kraft,...models.map(m=>m.file),...offMaps,...lines[0].map(m=>m.map),...lines.flat().flatMap(m=>m.views),
 ...reels.flatMap(r=>[r.cover,r.video]),signature,foodQR,...menu.map(d=>d.photo),'/levelup/lab/credits.txt']
