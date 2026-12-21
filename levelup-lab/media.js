import {elevation} from './framing.js'
const base='/levelup/assets/lab/'
export const url=relative=>base+relative
const rev=k=>k==='gpu'?'-36':k==='off'?'-32':k==='phone'?'-35':'-34'
const make=(profile,name,edition,angle,choices)=>choices.map(([it,en,light,dark],id)=>({
 profile,name,edition,angle,light,dark,id,rubber:profile==='off'?[1,0,1,-1,-1][id]:0,tilt:elevation,zoom:profile==='gpu'?.751:1,
 label:{name:it,en},file:url('model/'+profile+rev(profile)+'.glb'),
 screen:profile==='phone'?url('model/silk-42-'+id+'.webp'):null,
 map:profile==='off'?url('model/off-32-'+['decal','tangerine','ocean','obsidian','mint'][id]+'.webp'):null,
 views:Array.from({length:24},(_,j)=>url('model/'+profile+(profile==='gpu'?'-47v':'-45v')+id+'-'+j+'.webp'))
}))
const rgb=[
 ['Spettro RGB','RGB spectrum','#956cff','#18dcfc'],['Ghiaccio','Ice','#52ccff','#163552'],['Ambra','Amber','#ff772c','#582515'],
 ['Viola','Violet','#ac69ff','#361d54'],['Giada','Jade','#23ffbc','#114338']
]
export const lines=[
 make('off','OFF','LOW TOP',-.289*180/Math.PI,[
  ['White · Decal','White · Decal','#f1f0eb','#727375'],['Mandarino','Tangerine','#ee8154','#fff4e8'],['Oltremare','Ocean','#646ad5','#f3f5fa'],
  ['Ossidiana','Obsidian','#222227','#79787b'],['Menta','Mint','#73ddaf','#fffaf6']
 ]),
 make('phone','17PRO','MEMENTO EDITION',0,[
  ['Arancione cosmico','Cosmic Orange','#e97839','#9a411e'],['Argento','Silver','#d5d4d1','#797a7d'],['Blu profondo','Deep Blue','#3b475f','#162136'],
  ['Black','Black','#141518','#050507'],['Gun Metal','Gun Metal','#555c63','#2b3136']
 ]),
 make('porsche','918S','PORSCHE SPYDER',18,[
  ['Cromo liquido','Liquid chrome','#adb7c6','#323745'],['Rubino candy','Candy ruby','#8c0f27','#41091a'],
  ['Aurora bicolore','Aurora colour shift','#126578','#54278a'],['Perla champagne','Champagne pearl','#e6ded2','#967451'],
  ['Smeraldo dorato','Gilded emerald','#116048','#504f1b']
 ]),
 make('gpu','RTX30','3090 ROG STRIX',0,rgb),
 make('aorus','TRX40','AORUS XTREME',0,rgb),
]
export const models=lines.map(l=>l[0])
export const printPlates=Array.from({length:10},(_,i)=>url('print/plate-'+i+'-36.webp'))
export const studioLight=url('model/studio-light-36.webp')
export const offMaps=['off-normal'].map(key=>url('model/'+key+'-32.webp'))
// Local masters encoded for inline playback, posters for the side cards.
export const reels=[
 ['phonk','PHONK'],
 ['knives','Memento Knives'],
 ['food','Memento Food'],
 ['roma','Pizzeria Via Roma'],
 ['studio','Turning a blank canvas into an experience']
].map(([key,title])=>({
 key,title,cover:url('reels/'+key+'-39.webp'),src:url('reels/'+key+'-40.mp4')
}))
export const inlays=lines[0].map(m=>url('model/inlay-31-'+m.id+'.webp'))
export const kraft=url('model/kraft.webp')
export const foodBase='/levelup/food/'
export const foodQR=url('food/memento-food.svg')
export const signature=foodBase+'assets/brand/signature.svg';
export const labAssets=[...printPlates,studioLight,foodBase,kraft,...inlays,...models.map(m=>m.file),...offMaps,...lines[1].map(m=>m.screen),...lines[0].map(m=>m.map),...lines.flat().flatMap(m=>m.views),
 ...reels.flatMap(r=>[r.cover,r.src]),signature,foodQR,'/levelup/lab/credits.txt']
