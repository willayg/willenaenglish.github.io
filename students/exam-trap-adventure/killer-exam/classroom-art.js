/* Fixed pixel drawings for the classroom invaders. Every pose is an authored bitmap,
not a collection of limbs animated by canvas transforms. */
(function(g){'use strict';
const palette={a:'#202e3c',b:'#34475b',c:'#59746d',d:'#709c84',e:'#a4c39a',f:'#c9dfb0',g:'#142b37',h:'#68f3cb',i:'#dce5cf',j:'#586780',k:'#8e9eaf',l:'#d5e3dd',m:'#a5f1dc',n:'#f4c96e',o:'#32435b',p:'#343e32',q:'#5b6851',r:'#8a9070',s:'#c4c3a1',t:'#c8a38a',u:'#876c5e',v:'#4c596d',w:'#bd876c',x:'#e1ccb4',y:'#8d6e65',z:'#374741'};
function bitmap(rows){const cv=document.createElement('canvas');cv.width=Math.max(...rows.map(r=>r.length));cv.height=rows.length;const c=cv.getContext('2d');rows.forEach((r,y)=>[...r].forEach((v,x)=>{if(palette[v]){c.fillStyle=palette[v];c.fillRect(x,y,1,1)}}));return cv}
const heads=[
['......aaaaaaaa......','....aeeeeeeeeaa....','...aeeffffeeeeaa...','..aeefffffeeeedaa..','.aeeeeeeeeeeeeeda.','.aeeggdeeedgggeda.','.aeggggdeedgggeda.','.adggggdeedgggdda.','..adggdeeeedggda..','..adddeeeeeeddda..','...adddeeeeddca...','....adddddccaa....','.....accccaa......'],
['......aaaaaaaa......','....aeeeeeeeeaa....','...aeeffffeeeeaa...','..aeefffffeeeedaa..','.aeeeeeeeeeeeeeda.','.aeeeedeeeeedeeeda.','.adggggdeedgggdda.','.adddddeeedddddda.','..addddeeeedddda..','..adddeeeeeeddda..','...adddeeeeddca...','....adddddccaa....','.....accccaa......']
];
const bodies=[
['.......acca........','.....abdddca.......','....abddedcba......','...abdddhdcba......','..acbdddhdcbca.....','..adaaddddcada.....','..adaaddddcada.....','...aaaddddcaa......','.....addccca.......','.....accccca.......','.....ac..aca.......','.....ac..aca.......','....acc..acca......','....aaa..aaaa......'],
['.......acca........','.....abdddca.......','....abddedcba......','...abdddhdcba......','..acbdddhdcba......','.ada.addddcada.....','.aa..addddcada.....','.....addddcaa......','.....addccca.......','.....accccca.......','....ac...aca.......','...ac.....aca......','..acca....acca.....','..aaaa....aaaa.....'],
['.......acca........','.....abdddca.......','....abddedcba......','...abdddhdcbaa.....','...abdddhdcbca.....','...abaddddc.ada....','..adaaddddc..ada...','..aa.addddc...aa...','.....addccca.......','.....accccca.......','.....aca.ac........','....aca...ac.......','....acca...acca....','....aaaa...aaaa....']
];
const alien=[bitmap([...heads[0],...bodies[0]]),bitmap([...heads[1],...bodies[0]]),bitmap([...heads[0],...bodies[1]]),bitmap([...heads[0],...bodies[2]])];
const saucer=bitmap([
'...........................aaaaaaaaaa...........................',
'........................aaabbbbbbbbbbbaa........................',
'......................aabkkllllllkkjjbbaa......................',
'.....................abkllllmmmmlllkkjjba......................',
'....................abkllmmmmmllllkkkjjjba.....................',
'...................abkllmmmmmllllkkkjjjjba.....................',
'..................abkllllllmllllkkkjjjjjba.....................',
'.............aaaaaabkkkkkkkkkkkkjjjjjjjjbaaaaa.................',
'.........aaaakkllllkkkkkkkkkkkkkkjjjjjjjjkkkkaaaaa.............',
'......aaakkkkklllllllllllllllllllllllllkkkkkkkkkkkaaa.........',
'....aakkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkaa.......',
'..aabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaa.....',
'.aabkkkjjjkkkjjjkkkjjjkkkjjjkkkjjjkkkjjjkkkjjjkkkjjjkkbbaa....',
'.abkkhnjjkkhnjjkkhnjjkkhnjjkkhnjjkkhnjjkkhnjjkkhnjjkkhnjjba....',
'..aabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaa.....',
'....aaaoooooooooooooooooooooooooooooooooooooooooooooaaa.......',
'.......aaaaoooojjjjjjjjjjjjjjjjjjjjjjjjjooooooaaaaa............',
'............aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa................',
'......................aaabbbbbbbbaaa...........................'
]);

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

function draw(c,im,x,y,w,h){c.save();c.imageSmoothingEnabled=false;c.drawImage(im,Math.round(x-w/2),Math.round(y-h),Math.round(w),Math.round(h));c.restore()}
g.ExamTrapKillerArt=Object.freeze({alien,saucer,civilian,soldier,launcher,tank,draw});
})(window);
