const L=require("fs").readFileSync(0,"utf8").trim().split("\n");
for(const l of L){let r;try{r=JSON.parse(l)}catch{console.log(l.slice(0,200));continue}
console.log(r.name.padEnd(11),r.mode,r.kind.padEnd(17),"level",r.hit?r.hit.level:"-","N",r.hit&&r.hit.N||"-","ok",r.hit?r.hit.ok:"-","orbits",r.orbits,"comps",r.compositions,"ms",r.ms,"check",r.checkMs,"levels",JSON.stringify(r.levels))}
