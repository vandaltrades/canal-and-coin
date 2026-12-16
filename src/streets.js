// Blocking and sight lines in 640 by 360 painting coordinates.
// Positions are assigned by role, independent of the order of other saved props.
const cast={
 kaifeng:{
 guard:[[230,147],[410,147],[280,148],[360,148],[246,291],[396,291]],
 official:[[270,193],[366,193],[269,235],[376,235],[420,258],[218,254]],
 merchant:[[179,232],[470,230],[141,254],[538,257],[195,190],[445,194]],
 porter:[[191,259],[459,265],[263,326]],
 silk:[[156,245]],porcelain:[[109,254],[202,212]],tea:[[514,251],[445,219]],coins:[[571,252]],
 girl:[[173,269]],boy:[[223,232]],apprentice:[[455,235]],wife:[[397,271]],merchantwife:[[592,262]],courtesan:[[493,247]],musician:[[433,245]]},
 yanjing:{
 guard:[[362,108],[425,108],[486,179],[573,181]],archer:[[402,140],[438,215],[353,261],[460,185],[420,278]],
 monk:[[199,213],[221,215],[175,313],[128,335],[293,181]],rug_seller:[[505,265],[548,276],[445,310]],
 rugs:[[492,262],[575,308]],wool:[[458,294]],saddles:[[450,254]],tea_jars:[[523,309]],
 lo_rider:[[386,192]],khitan:[[481,215]],girl:[[411,248]],refugee:[[285,309]],boy:[[341,305]]},
 dongjing:{
 warrior:[[201,120],[381,120],[249,136],[269,354],[377,354],[411,162],[223,238]],
 smith:[[97,145],[156,159]],fur_trader:[[465,181],[508,189],[434,205]],sled_porter:[[189,176],[281,200]],
 iron:[[117,143]],firewood:[[135,153],[92,254]],furs:[[448,178],[494,188],[419,196]],grain:[[362,209],[42,161]],
 jinworker:[[168,146]],wounded:[[214,171]],refugee:[[364,238]],jincavalry:[[358,162]]}
};
export function blockStreet(id,point){
 const counts={};
 return k=>{
  const role=k.replace(/^%\w+?_|^c_q3_/,'');
  const row=cast[id][role],i=counts[role]||0;
  counts[role]=i+1;
  return row?.[i]?point(...row[i]):null
 }
}
export const walks={
 kaifeng:[[190,217,249],[384,224,450],[75,263,201],[443,260,556],[316,273,316,347],[183,248,236],[402,242,456]],
 yanjing:[[342,191,450],[114,321,199],[326,303,359,226]],
 dongjing:[[310,144,326,246],[169,152,328]]
};
