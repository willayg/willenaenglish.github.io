/* Fixed pixel drawings for the classroom invaders. Every pose is an authored bitmap,
not a collection of limbs animated by canvas transforms. */
(function(g){'use strict';
const palette={a:'#202e3c',b:'#34475b',c:'#59746d',d:'#709c84',e:'#a4c39a',f:'#c9dfb0',g:'#142b37',h:'#68f3cb',i:'#dce5cf',j:'#586780',k:'#8e9eaf',l:'#d5e3dd',m:'#a5f1dc',n:'#f4c96e',o:'#32435b',p:'#343e32',q:'#5b6851',r:'#8a9070',s:'#c4c3a1',t:'#c8a38a',u:'#876c5e',v:'#4c596d',w:'#bd876c',x:'#e1ccb4',y:'#8d6e65',z:'#374741'};
function bitmap(rows){const cv=document.createElement('canvas');cv.width=Math.max(...rows.map(r=>r.length));cv.height=rows.length;const c=cv.getContext('2d');rows.forEach((r,y)=>[...r].forEach((v,x)=>{if(palette[v]){c.fillStyle=palette[v];c.fillRect(x,y,1,1)}}));return cv}
// Three distinct invader silhouettes. Fixed complete bitmap frames.
const trooperHead=['.....aaaaaa.....','...aaeeeeeaa....','..aeeeffeeeda...','..aeeeeddeeda...','..aegggdgggda...','...adggdggda....','...adeddeda.....','....adddda......','.....acca.......'];
const trooperBody=[
['.....accca......','....acdhca......','...acddhdca.....','..acaddhdaca....','..ac.addca.ac...','..ac.addca.ac...','..aa.accca.aa...','.....accca......','.....ac.cca.....','....ac...ca.....','....ac...ca.....','...acc...cca....','...aaa...aaa....'],
['.....accca......','....acdhca......','...acddhdca.....','..acaddhdaca....','..ac.addca.ac...','..aa.addca..a...','.....accca......','.....accca......','....acc.ca......','...ac....ca.....','..ac......ca....','..acc.....cca...','..aaa.....aaa...'],
['.....accca......','....acdhca......','...acddhdca.....','..acaddhdaca....','..ac.addca.ac...','..ac.addca.aa...','..aa.accca......','.....accca......','.....accca......','.....ac.ca......','....ac...ca.....','....acc..cca....','....aaa..aaa....']];
const alien=trooperBody.map(body=>bitmap([...trooperHead,...body]));alien.push(alien[1]);
const hunter=bitmap([
'..........aaaaaa..........','........aaeffeeeaa........','.......aeeffffeeda........','......aeeeedddeedda.......','......aegggddgggdda.......','.......adggddggdda........','.......adedddeeda.........','........adddddda..........','.........accca............','.....aaaaacccaaaaa........','...aacddcaddcadcddaa......','..acdddccaddcaccdddca.....','..acdcacddhhddcacdca......','..accaacddhhddcaacca......','..aca.acddhhddca.aca......','..aca.acddddddca.aca......','..aca..acccc ca..aca......','..aca..acccc ca..aca......','..aca..accccca...aca......','..aaa..accccca...aaa......','.......accccca............','.......acc.acc............','......acc...acc...........','......aca...aca...........','.....acca...acca..........','.....aaa.....aaa..........']);
const giant=bitmap([
'...............aaaaaaaa...............','............aaaeeeeeeaaa..............','..........aaeeffffffeeedaa............','.........aeefffffeeeeedddda...........','........aeeeffeeeedddeeeddda..........','.......aeeeedddeeeeeedddeddda.........','.......aegggggdeeedgggggeddda.........','.......adgggggdeeedgggggdddda.........','........adggggdeeedggggdddda..........','........adddddeeeedddddddda...........','.........adddeeeeeeeddddda............','..........addddeeddddddda.............','...........acdddddcccaa...............','............accccccca.................','............acdhdhcca.................','...........aacdhdhccaa................','......aaaaaaccddddccaaaaaa............','....aacdddddaccddccaaddddcaa..........','...acddddddcaccddccacddddddca.........','..acdddcaaacddhhhhddcaaacdddca........','..acddca..acdhhhhhdca..acdddca........','..accca...acddhhddca...acccca.........','..acca....acddddddca....acca..........','..acca....acddddddca....acca..........','..acca.....accccca......acca..........','..acca.....accccca......acca..........','..acca.....accccca......acca..........','..aaa......accccca......aaa...........','...........accccca....................','...........acc.acc....................','..........acc...acc...................','..........acc...acc...................','.........acca...acca..................','.........aaa.....aaa..................']);
const jet=bitmap(['.............................aa.....','...........................aakka....','.........................aakkkka....','.....aa.................aakkkkka....','....akka..............aakkkkkkka....','...akkkka...........aakkkllllkka....','..akkkkkkaaaaaaaaaaakkkkkkllllkaa...','.akkkkkkkkkkkkkkkkkkkkkkkkkkkkkaa...','aakkkkkkkkkkkkkkkkkkkkkkkkaaaaa.....','..aaaaaakkkkkkkkkkkkkkaaaa..........','........aakkkkkkkkaaaa..............','..........akkkkka...................','............akka....................','.............aa.....................']);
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
g.ExamTrapKillerArt=Object.freeze({alien,hunter,giant,jet,saucer,civilian,soldier,launcher,tank,draw});
})(window);
