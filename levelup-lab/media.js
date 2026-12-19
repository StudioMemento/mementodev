const base='/levelup/assets/lab/'
export const url=relative=>base+relative
const rev=k=>k==='gpu'?'-36':k==='off'?'-32':k==='phone'?'-35':'-34'
const make=(profile,name,edition,angle,choices)=>choices.map(([it,en,light,dark],id)=>({
 profile,name,edition,angle,light,dark,id,rubber:profile==='off'?[1,0,1,-1,-1][id]:0,tilt:profile==='off'?15:profile==='porsche'?11:profile==='gpu'?15:profile==='aorus'?6:10,zoom:profile==='gpu'?.751:1,
 label:{name:it,en},file:url('model/'+profile+rev(profile)+'.glb'),
 screen:profile==='phone'?url('model/home-'+[0,1,2,2,1][id]+'.webp'):null,
 map:profile==='off'?url('model/off-32-'+['decal','tangerine','ocean','obsidian','mint'][id]+'.webp'):null,
 views:Array.from({length:24},(_,j)=>url('model/'+profile+(profile==='aorus'?'-35v':profile==='porsche'?'-36v':profile==='phone'&&id<3?'-35v':'-39v')+id+'-'+j+'.webp'))
}))
const rgb=[
 ['Spettro RGB','RGB spectrum','#956cff','#18dcfc'],['Ghiaccio','Ice','#52ccff','#163552'],['Ambra','Amber','#ff772c','#582515'],
 ['Viola','Violet','#ac69ff','#361d54'],['Giada','Jade','#23ffbc','#114338']
]
export const lines=[
 make('off','OFF','LOW TOP',12,[
  ['White · Decal','White · Decal','#f1f0eb','#727375'],['Mandarino','Tangerine','#ee8154','#fff4e8'],['Oltremare','Ocean','#646ad5','#f3f5fa'],
  ['Ossidiana','Obsidian','#222227','#79787b'],['Menta','Mint','#73ddaf','#fffaf6']
 ]),
 make('phone','17PRO','MEMENTO EDITION',206,[
  ['Arancione cosmico','Cosmic Orange','#e97839','#9a411e'],['Argento','Silver','#d5d4d1','#797a7d'],['Blu profondo','Deep Blue','#3b475f','#162136'],
  ['Black','Black','#141518','#050507'],['Gun Metal','Gun Metal','#555c63','#2b3136']
 ]),
 make('porsche','918','PORSCHE SPYDER',36,[
  ['Cromo liquido','Liquid chrome','#adb7c6','#323745'],['Rubino candy','Candy ruby','#8c0f27','#41091a'],
  ['Aurora bicolore','Aurora colour shift','#126578','#54278a'],['Perla champagne','Champagne pearl','#e6ded2','#967451'],
  ['Smeraldo dorato','Gilded emerald','#116048','#504f1b']
 ]),
 make('gpu','RTX','3090 ROG STRIX',-16,rgb),
 make('aorus','TRX40','AORUS XTREME',-15,rgb),
]
export const models=lines.map(l=>l[0])
export const printPlates=Array.from({length:10},(_,i)=>url('print/plate-'+i+'-36.webp'))
export const studioLight=url('model/studio-light-36.webp')
export const offMaps=['off-normal'].map(key=>url('model/'+key+'-32.webp'))
// Keep the initial order in sync with the channel selection. One local
// poster per Short, no video downloads until the visitor starts the player.
export const reels=[
 ['phonk','PHONK','nN6Ejp5H0yA'],
 ['knives','Memento Knives','y7MlWmVYybM'],
 ['food','Memento Food','KG1R-wqIudo'],
 ['roma','Pizzeria Via Roma','ZJRsHkCyyec'],
 ['studio','Turning a blank canvas into an experience','MudAfTyoa00']
].map(([key,title,id])=>({
 key,title,id,cover:url('reels/'+key+'-39.webp'),
 link:'https://www.youtube.com/shorts/'+id,
 player:'https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1&autoplay=1&rel=0&loop=1&playlist='+id
}))
export const inlays=lines[0].map(m=>url('model/inlay-31-'+m.id+'.webp'))
export const kraft=url('model/kraft.webp')
export const foodBase='/levelup/food/'
export const menu=[["velvet", "Velvet", "Velvet", 16.0, ["Manzo 200 g", "Cheddar", "Maionese", "Cipolla", "Pomodoro", "Lattuga", "Pane artigianale", "Patate fritte"], ["Beef patty 200 g", "Cheddar", "Mayonnaise", "Onion", "Tomato", "Lettuce", "Artisan bun", "French fries"]], ["brace", "Brace", "Ember", 16.0, ["Manzo 200 g", "Bacon croccante", "Lattuga", "Pomodoro", "Maionese", "Ketchup", "Pane artigianale", "Patate fritte"], ["Beef patty 200 g", "Crispy bacon", "Lettuce", "Tomato", "Mayonnaise", "Ketchup", "Artisan bun", "French fries"]], ["avocado", "Avocado", "Avocado", 17.0, ["Manzo 200 g", "Guacamole", "Cetriolini", "Salsa burger", "Cheddar", "Pane artigianale", "Patate fritte"], ["Beef patty 200 g", "Guacamole", "Pickles", "Burger sauce", "Cheddar", "Artisan bun", "French fries"]], ["millefoglie", "Millefoglie", "Millefeuille", 9.0, ["Pasta sfoglia", "Crema pasticcera", "Vaniglia", "Zucchero a velo"], ["Puff pastry", "Custard", "Vanilla", "Icing sugar"]], ["tiramisu", "Tiramisù", "Tiramisu", 8.5, ["Mascarpone", "Savoiardi", "Caffè espresso", "Uovo", "Cacao"], ["Mascarpone", "Savoiardi biscuits", "Espresso", "Egg", "Cocoa"]]].map(([key,it,en,price,ingredients,english])=>({key,it,en,price,ingredients,english,photo:foodBase+'assets/menu/'+key+'-a.webp'}))
export const foodQR=url('food/memento-food.svg')
export const signature=foodBase+'assets/brand/signature.svg';
export const labAssets=[...printPlates,studioLight,foodBase,kraft,...inlays,...models.map(m=>m.file),...offMaps,...lines[1].map(m=>m.screen),...lines[0].map(m=>m.map),...lines.flat().flatMap(m=>m.views),
 ...reels.map(r=>r.cover),signature,foodQR,...menu.map(d=>d.photo),'/levelup/lab/credits.txt']
