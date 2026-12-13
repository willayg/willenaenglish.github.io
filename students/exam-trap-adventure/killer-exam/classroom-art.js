/* Fixed pixel drawings for the classroom invaders. Every pose is an authored bitmap,
not a collection of limbs animated by canvas transforms. */
(function(g){'use strict';
const palette={a:'#202e3c',b:'#34475b',c:'#59746d',d:'#709c84',e:'#a4c39a',f:'#c9dfb0',g:'#142b37',h:'#68f3cb',i:'#dce5cf',j:'#586780',k:'#8e9eaf',l:'#d5e3dd',m:'#a5f1dc',n:'#f4c96e',o:'#32435b',p:'#343e32',q:'#5b6851',r:'#8a9070',s:'#c4c3a1',t:'#c8a38a',u:'#876c5e',v:'#4c596d',w:'#bd876c',x:'#e1ccb4',y:'#8d6e65',z:'#374741'};
function bitmap(rows){const cv=document.createElement('canvas');cv.width=Math.max(...rows.map(r=>r.length));cv.height=rows.length;const c=cv.getContext('2d');rows.forEach((r,y)=>[...r].forEach((v,x)=>{if(palette[v]){c.fillStyle=palette[v];c.fillRect(x,y,1,1)}}));return cv}
// Fixed side/three-quarter fighter silhouette: long pointed nose, raised
// canopy, distinct swept wings and twin tails. Original fictional aircraft.
const jet=(()=>{const cv=document.createElement('canvas');cv.width=96;cv.height=38;const c=cv.getContext('2d');
 const p=(color,pts)=>{c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
 p('#26333f',[[5,19],[12,15],[12,3],[19,2],[29,15],[39,15],[33,4],[40,4],[57,15],[67,15],[76,19],[93,22],[94,24],[80,27],[55,28],[43,36],[33,36],[39,27],[13,27],[5,24]]);
 p('#748b9e',[[12,18],[12,4],[18,4],[28,17],[39,17],[35,6],[40,6],[54,17],[66,17],[77,21],[91,23],[78,25],[52,26],[42,34],[35,34],[41,25],[12,25]]);
 p('#a8b8c4',[[15,18],[54,17],[65,18],[77,22],[89,23],[59,23],[34,22],[15,22]]);
 p('#4b6477',[[31,20],[44,22],[54,25],[42,34],[35,34],[40,25]]);
 p('#304958',[[49,17],[55,11],[63,11],[72,19],[65,20]]);
 p('#83c5d5',[[53,16],[57,12],[62,12],[68,17],[63,18]]);
 p('#d3e2e5',[[55,15],[58,13],[62,13],[64,15]]);
 p('#2e3945',[[8,19],[15,19],[16,25],[8,25]]);
 p('#b5c3cc',[[10,18],[17,18],[17,20],[10,20]]);
 p('#e2aa65',[[5,20],[9,20],[9,24],[5,24],[1,22]]);
 return cv})();
// Original complete-frame distant ground actors, sized for the schoolyard.
// No real-world weapon models, no separate moving limbs.
const civilian=[
 bitmap(['....aaaa....','...atuua....','...attta....','....ata.....','...avvva....','..avvvvva...','..atavvta...','....vvva....','....ava.....','...av.ava...','..ava..ava..','..aa....aa..']),
 bitmap(['....aaaa....','...atuua....','...attta....','....ata.....','...avvva....','..avvvvva...','..atvvvta...','....vvva....','....ava.....','....avva....','.....ava....','.....aaa....']),
 bitmap(['....aaaa....','...atuua....','...attta....','....ata.....','...avvva....','..avvvvva...','..atavvta...','....vvva....','....ava.....','...ava.aa...','..ava...aa..','..aa........'])
];
const soldier=[
 bitmap(['....pppp....','...pqqqqp...','...prrrrp...','....tuta....','...pqqqp....','..pqqqqpp...','..pqrqqqpp..','...pqqqp....','....ppp.....','...pq.pqp...','..pq...pqp..','..pp....pp..']),
 bitmap(['....pppp....','...pqqqqp...','...prrrrp...','....tuta....','...pqqqp....','..pqqqqpp...','..pqrqqqpp..','...pqqqp....','....ppp.....','....pqqp....','.....pqp....','.....ppp....']),
 bitmap(['....pppp....','...pqqqqp...','...prrrrp...','....tuta....','...pqqqp....','..pqqqqpp...','..pqrqqqpp..','...pqqqp....','....ppp.....','...pqp.pp...','..pqp...pp..','..pp........'])
];
const launcher=bitmap(['....pppp........','...pqqqqp.......','...prrrrp.......','....tuta........','...pqqqpaaaaaa..','..pqqqqqrrrrra..','..pqrqqqaaaaaa..','...pqqqp........','....ppp.........','...pq.pqp.......','...pq..pq.......','...pp..pp.......']);
const tank=bitmap(['..............pppppp...........','............ppqqqqqpp..........','...........pqqrrqqqqppppppppp..','......ppppppqqqqqqqqqqrrrrrrp..','...pppqqqqqqqqqqqqqqqpppppppp..','..pqqqqrrrrrrrrrqqqqqqqqqqp....','.ppppppppppppppppppppppppppp...','.pbbbbbbbbbbbbbbbbbbbbbbbbbp...','.pbjbjbjbjbjbjbjbjbjbjbjbjbp...','..ppppppppppppppppppppppppp....']);

const tankWreck=bitmap(['...................aaa.........','............aabbbaaaa..........','...........abbbba..............','......aaaabbbbaaaaaaaa.........','...aaabbbbbbbbbbbbbbbbaaa......','..abbbbbbbbbbbbaabbbbbbbba.....','.aaaaaaaaaaaaaaaaaaaaaaaaaa....','.abbbbbbbbbbbbbbbbbbbbbbbba....','.abjajbajbajbajbajbajbajba....','..aaaaaaaaaaaaaaaaaaaaaaaa.....']);
function draw(c,im,x,y,w,h){c.save();c.imageSmoothingEnabled=false;c.drawImage(im,Math.round(x-w/2),Math.round(y-h),Math.round(w),Math.round(h));c.restore()}
g.ExamTrapKillerArt=Object.freeze({jet,civilian,soldier,launcher,tank,tankWreck,draw});
})(window);
