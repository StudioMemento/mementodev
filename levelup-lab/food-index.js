// The printed spreads and the phone shop share one catalogue, in the same order.
import data from '../public/levelup/food/catalog.json' with {type:'json'}
import {foodBase} from './media.js'
export const courses=data.categories.map(({id,it,en})=>({id,it,en}))
export const menu=data.items.map(d=>({
 key:d.id,course:d.category,it:d.name.it,en:d.name.en,price:d.priceCents/100,
 ingredients:d.ingredients.it,english:d.ingredients.en,photo:foodBase+d.image,serving:d.serving
}))
export const dishes=new Map(menu.map(d=>[d.key,d]))
export const sections=courses.map(c=>menu.filter(d=>d.course===c.id))
