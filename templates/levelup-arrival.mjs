// Build-time only. Each slot has a little of its own artwork before the
// application or any image request completes. Nothing here starts a player.
import sharp from 'sharp'
import {readFile} from 'node:fs/promises'
import {photoURL} from '../public/js/campaign-images.mjs'
import {models,reels} from '../levelup-lab/media.js'
import {fold} from '../levelup-lab/carton.js'
import {menu} from '../levelup-lab/food-index.js'

async function thumbnail(src,width) {
 const file=new URL('../public'+src.split('?')[0],import.meta.url)
 const pixels=await sharp(await readFile(file)).resize({width,withoutEnlargement:true})
    .webp({quality:58,alphaQuality:75}).toBuffer()
 return "url('data:image/webp;base64,"+pixels.toString('base64')+"')"
}
export async function openingArt(benefits,poster) {
 const hero={}
 await Promise.all(benefits.map(async ({asset})=>{
  const [wide,phone]=await Promise.all(['desktop','mobile'].map(crop=>thumbnail(photoURL(asset,crop),96)))
  hero[asset]='--tiny-wide:'+wide+';--tiny-phone:'+phone+';'
 }))
 const demo='--demo-wide:'+await thumbnail(poster.source,88)+';--demo-tall:'+await thumbnail(poster.srcset,54)
 const urls=[...reels.map(({cover},i)=>['film-'+i,cover,44]),
    ['off',models[0].views[0],232],['dish',menu[0].photo,104]]
 const thumbs=(await Promise.all(urls.map(async ([name,src,w])=>'--lu-'+name+':'+await thumbnail(src,w)))).join(';')
 return {hero,demo,thumbs}
}
const logo=(await readFile(new URL('../levelup-lab/icons.svg',import.meta.url),'utf8'))
 .match(/<symbol id="lu-s-mmt" ([\s\S]*?)<\/symbol>/)[1]
const mark='<svg fill="currentColor" '+logo+'</svg>'
// The proof uses the very same hinges and dimensions as the interactive pack.
const net=fold(0).map(({p,lid})=>'<polygon fill="'+(lid?'#ece7dc':'#c4baaa')+
 '" points="'+p.map(([x,y])=>Math.round(x*100)+','+Math.round(-y*100)).join(' ')+'"/>').join('')
const lid=mark.replace('<svg ','<svg x="-73" y="-284" width="146" height="172" stroke="none" style="color:#252423" ')
const proof='<svg viewBox="-580 -480 1160 960" stroke="#674532" stroke-width="2">'+net+lid+'</svg>'
const looks={
 shorts:'<i></i><i></i><i></i>',
 modello:'<i></i>',
 campagna:'<i></i><i></i><i></i>',
 montaggio:'<i></i><i></i>',
 packaging:proof,
 merch:'<i>'+mark+'</i><i>'+mark+'</i>',
 layout:'<i>'+mark+'</i>',
 'menu-food':'<i>'+mark+'</i><i></i>'
}
export function stageMarkup(key){
 if(!looks[key])throw Error('Missing LevelUp preview '+key)
 return '<span class="lu-arrival" aria-hidden="true" inert>'+looks[key]+'</span>'
}
