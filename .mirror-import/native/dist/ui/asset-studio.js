// Presentation-only mappings. Catalog IDs and saved gameplay records never change.
export const BANNER_ART = Object.freeze({
  pet: Object.freeze({id:'banner-pet-r1',path:'./assets/studio/ngu-thu-vien-r1.webp',width:1440,height:480}),
  puppet: Object.freeze({id:'banner-puppet-r1',path:'./assets/studio/co-quan-duong-r1.webp',width:1440,height:480}),
  formation: Object.freeze({id:'banner-formation-r1',path:'./assets/studio/tran-phap-r1.webp',width:1440,height:480})
});

export const ENTITY_ART = Object.freeze({
  'beast:bt_ex_0': Object.freeze({id:'portrait-bt-ex-0-r1',path:'./assets/studio/thanh-van-linh-ho-r1.webp',width:192,height:192}),
  'puppet:pp_01': Object.freeze({id:'portrait-pp-01-r1',path:'./assets/studio/moc-ngau-co-quan-r1.webp',width:192,height:192})
});

export const AREA_ART = Object.freeze({
  village: Object.freeze({id:'region-village-legacy',path:'./assets/thanh-van-thon.webp'}),
  forest: Object.freeze({id:'region-forest-r1',path:'./assets/studio/hac-phong-lam-r1.webp',width:1440,height:480}),
  mountain: Object.freeze({id:'region-mountain-legacy',path:'./assets/thanh-van-son.webp'})
});

export const EFFECT_ART = Object.freeze({
  burn:Object.freeze({icon:'flame',color:'red'}),
  poison:Object.freeze({icon:'poison',color:'jade'}),
  freeze:Object.freeze({icon:'frost',color:'blue'}),
  stun:Object.freeze({icon:'lightning',color:'gold'}),
  weak:Object.freeze({icon:'weaken',color:'purple'}),
  break:Object.freeze({icon:'brokenShield',color:'gold'}),
  regen:Object.freeze({icon:'heart',color:'jade'}),
  shield:Object.freeze({icon:'shield',color:'blue'}),
  power:Object.freeze({icon:'sword',color:'red'}),
  guard:Object.freeze({icon:'formation',color:'jade'})
});

export const entityImage = (kind,id) => {
  if (typeof kind !== 'string' || typeof id !== 'string') return null;
  const key = kind + ':' + id;
  return Object.hasOwn(ENTITY_ART,key) ? ENTITY_ART[key] : null;
};
export const areaImage = id => typeof id === 'string' && Object.hasOwn(AREA_ART,id) ? AREA_ART[id] : null;
export const effectAppearance = id => typeof id === 'string' && Object.hasOwn(EFFECT_ART,id) ? EFFECT_ART[id] : {icon:'sparkle',color:'purple'};
